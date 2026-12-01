import fs from 'node:fs/promises'
import path from 'node:path'
import type { FastifyInstance } from 'fastify'

export function startCleanupJob(app: FastifyInstance) {
  // 每 10 分钟执行一次清理任务 (  )
  const INTERVAL_MS = 1000;
  
  const timer = setInterval( async () => {
    try {
      const now = new Date();

      const expiredItems = await app.prisma.transferItem.findMany({
        where: { 
          OR:  [{ expiresAt: { lt: now } }, { remainingDownloads: 0 }] 
        },
      });

      if(expiredItems.length === 0) return;

      for (const item of expiredItems) {
        const filePath = path.join(process.cwd(), 'uploads', item.storageName);
        try {
          await fs.unlink(filePath);
        } catch {
          // 忽略文件不存在的Error
        }
      }

      const { count } = await app.prisma.transferItem.deleteMany({
        where: { id: { in: expiredItems.map((item) => item.id) } }
      })

      app.log.info(`[CleanupJob] had cleaned ${count} pieces files`)
    } catch (err) {
      app.log.error(err, '[CleanupJob] failed');
    }
  }, INTERVAL_MS )

  app.addHook('onClose', async() => {
    clearInterval(timer)
  })
}