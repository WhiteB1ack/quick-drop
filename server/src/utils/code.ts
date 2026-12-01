// 生成不重复的4位提取码函数工具
const CHARSET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const BASE = CHARSET.length;
const MAX_NUM = Math.pow(BASE, 4);

const PRIME_MULTIPLTER = 682759;
const SALT = 12345;

/**
 * 根据自增 ID 生成唯一的4位提取码
 * @param id 1 ~ 1048576 之间的正整数
 */

export function encodeIdToCode( id: number ): string {
  if (id <= 0 || id > MAX_NUM){
    throw new Error('ID 超出4位提取码容量范围');
  }

  // 核心混淆公式: ( id * PRIME_MULTIPLIER + SALT ) % MAX_NUM;
  let obfuscated = ( id * PRIME_MULTIPLTER + SALT ) % MAX_NUM;

  // 转换为 4 位 32 进制字符串
  let code = '';
  for ( let i = 0; i < 4; i++ ){
    code = CHARSET[obfuscated % BASE] + code;
    obfuscated = Math.floor(obfuscated / BASE);
  }

  return code;
}

import path from 'node:path'
import { randomUUID } from 'node:crypto';

export function generateStorageName ( originalName: string ): string {
  const ext = path.extname(originalName).toLocaleLowerCase();

  return `${randomUUID()}${ext}`;
}