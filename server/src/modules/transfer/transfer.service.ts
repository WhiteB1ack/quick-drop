import fastify, { FastifyReply, FastifyRequest } from "fastify"
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from "node:stream/promises";
import { encodeIdToCode, generateStorageName } from "../../utils/code.js";
import { randomUUID } from 'node:crypto';

// 核心业务逻辑（生成4位码、落库、原子扣减次
export async function transferHealthHandler (
  request: FastifyRequest, 
  rpely: FastifyReply
) {
  return rpely.code(200).send({ 
    status: 'ok', 
    timeStamp: new Date().toISOString() 
  })
} 

export async function transferUploadFile (
  request: FastifyRequest,
  reply: FastifyReply
) {
  const data = await request.file();

  if(!data){
    return reply.code(400).send({ message: '未检测到上传文件' });
  }

  // 生成 storageName 并拼接磁盘保存路径
  const downloadsRaw = (data.fields.remainingDownloads as { value?: string } | undefined)?.value;
  const remainingDownloads = downloadsRaw !== undefined ? Number(downloadsRaw) : 1;
  const storageName = generateStorageName(data.filename);
  const savePath = path.join(process.cwd(), 'uploads', storageName);
  let tempCode;
  await pipeline(data.file, fs.createWriteStream(savePath));

  const fileSize = fs.statSync(savePath).size

  const finalRecord = await request.server.prisma.$transaction(async (tx : any) => {
    // 1. 先插入记录, code 用随机临时值占位
    const tempRecord = await tx.transferItem.create({
      data: {
        code: `tmp_${randomUUID().slice(0, 8)}`,
        storageName: storageName,
        originalName: data.filename,
        mimeType: data.mimetype,
        fileSize: fileSize,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        remainingDownloads: remainingDownloads
      }
    })

    const pickupCode = encodeIdToCode(tempRecord.id);
    tempCode = pickupCode

    return tx.transferItem.update({
      where: { id: tempRecord.id },
      data: { code: pickupCode }
    })
  }) 

  return reply.code(201).send({
    code: tempCode,
    originalName: data.filename,
    fileSize: fileSize,
    expiresAt:  new Date(Date.now() + 24 * 60 * 60 * 1000),
  })
}

export async function transferDownload(
  request: FastifyRequest,
  reply: FastifyReply
) {

  const { code } = request.params as { code: string }
  // 1.
  const fileRecord = await request.server.prisma.transferItem.findUnique({
    where: { 
      code,
      remainingDownloads: { gt: 0 }     
    }
  });

  if(!fileRecord){
    return reply.code(400).send({ message: '提取码无效或文件不存在' });
  }

  if(fileRecord.remainingDownloads < 1){
    return reply.code(401).send({ message: '提取码无效, 已过期或提取次数已用尽' })
  }

  if(fileRecord.expiresAt < new Date()){
    return reply.code(410).send({ message: '该文件已过期并失效' })
  }

  const filePath = path.join(process.cwd(), 'uploads', fileRecord.storageName);
  if(!fs.existsSync(filePath)) {
    return reply.code(404).send({ message: '服务器上的物理文件已丢失' })
  }

  await request.server.prisma.transferItem.update({
    where: { code },
    data: { remainingDownloads: { decrement: 1 } } 
  })

  const encodedFileName = encodeURIComponent(fileRecord.originalName);
  reply.header('content-type', fileRecord.mimeType || 'application/octet-stream');
  reply.header(
    'content-disposition',
    `attachment; filename*=UTF-8''${encodedFileName}`
  )

  
  const fileStream = fs.createReadStream(filePath)
  return reply.send(fileStream)
}