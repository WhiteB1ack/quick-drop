import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { transferHealthHandler, transferUploadFile, transferDownload } from "./transfer.service.js";
import { CreateTransfersUploadResponseSchema, CreateTransfersDownloadParamsSchema } from "./transfer.schema.js";


export const transferRoutes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get('/ping', transferHealthHandler)

  // 路由1: 校验api是否正常    GET  /api/transfers/health

  // 路由2: 发送文件内容并返回短码   POST /api/transfers/
  fastify.post(
    '/file', 
    {
      schema: {
        response: {
          201: CreateTransfersUploadResponseSchema,
        },
      },
    },
    transferUploadFile
  )


  // 路径3: 根据短码进行校验, 并获取文件的下载链接与信息.       GET  /api/transfers/:code/
  fastify.get(
    '/:code',
    {
      schema: {
        params: CreateTransfersDownloadParamsSchema
      }
    },
    transferDownload
  )


}

export default transferRoutes