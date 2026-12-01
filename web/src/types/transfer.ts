export interface CreateTransfersResponse {
  code: string,
  originalName: string,
  fileSize: number,
  expiresAt: string, 
  remainingDownloads?: number
}