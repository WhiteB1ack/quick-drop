import Fastify, { type FastifyError } from 'fastify'
import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'

import { startCleanupJob } from './jobs/cleanup.job.js'
import { transferRoutes } from './modules/transfer/transfer.route.js'
import prismaPlugin from './plugins/prisma.js'
import corsPlugin from './plugins/cors.js'
import multipartPlugin from './plugins/multipart.js'

export async function buildApp() {
  const app = Fastify({
    logger: {
      transport: {
        target: 'pino-pretty',
      },
    },
  }).withTypeProvider<TypeBoxTypeProvider>();



  // 注册数据库插件
  await app.register(corsPlugin);
  await app.register(multipartPlugin);
  await app.register(prismaPlugin)
  startCleanupJob(app)

  // 健康检查接口
  app.get('/api/health', async () => {
    return { status: 'ok', timeStamp: new Date().toISOString() }
  })

  // 注册业务路由
  await app.register(transferRoutes, { prefix: '/api/transfers' })

  // 6. 全局统一报错
  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error(error);

    // 如果TypeBox 参数校验失败, 返回 400
    if(error.validation) {
      return reply.status(400).send({
        message: '请求参数格式不正确',
        details: error.validation
      })
    }

    const statusCode = error.statusCode ?? 500;
    return reply.status(statusCode).send({
      message: statusCode === 500 ? '服务器内部错误' : error.message
    })
  })

  return app;
}