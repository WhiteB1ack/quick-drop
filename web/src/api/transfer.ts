import request from "./request"
import { CreateTransfersResponse } from "../types/transfer"

// 接口1: /api/transfers/ping  GET
export const createTransfersHealth = () => {
  return request.get('/ping')
}

// 接口2: /api/transfers/file  POST
export const createTransfersUpload = (formData: FormData) => {
  return request.post<CreateTransfersResponse>('/file', formData)
}

// 接口3: /api/transfers/:code GET
export const createTransferDownload = (code: string) => {
  return request.get(`/${code}`, {
    responseType: 'blob'
  })
}