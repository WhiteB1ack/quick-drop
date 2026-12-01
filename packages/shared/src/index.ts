export type TransferType = 'TEXT' | 'FILE';

export interface CreateTransferResponse {
  code: string;
  type: TransferType;
  expiresAt: string;
  remainingViews: number;
}

export interface TransferMetaResponse {
  code: string;
  type: TransferType;
  textContent?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  remainingViews: number;
  expiresAt: string;
}