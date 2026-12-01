// upload - request
// originalName, mimeType, fileSize, createdAt

// upload - reply
// code ... 

import { Type, type Static } from '@sinclair/typebox'
 
export const CreateTransfersUploadResponseSchema = Type.Object({
  code: Type.String({ minLength: 4, maxLength: 4 }),
  originalName: Type.String(),
  fileSize: Type.Number(),
  expiresAt: Type.String(),         // JSON 传输 Date 会被自动序列化为 ISO 字符串
});

const CodeSchema = Type.String({
  maxLength: 4,
  minLength: 4
})

export const CreateTransfersDownloadParamsSchema = Type.Object({
  code: CodeSchema
})

export type CreateTransfersUploadResponse = Static<typeof CreateTransfersUploadResponseSchema>
export type CreateTransfersDownloadParams = Static<typeof CreateTransfersDownloadParamsSchema>