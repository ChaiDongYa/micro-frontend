import type { PaginationParams } from './api'

export interface OrderInfo {
  id: string
  orderNo: string
  userId: string
  userName: string
  items: OrderItem[]
  totalAmount: number
  discountAmount: number
  payAmount: number
  status: OrderStatus
  payMethod: 'wechat' | 'alipay' | 'bank' | 'cash'
  remark: string
  createdAt: string
  paidAt?: string
  cancelledAt?: string
}

export interface OrderItem {
  productId: string
  productName: string
  price: number
  quantity: number
  subtotal: number
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipping'
  | 'completed'
  | 'cancelled'
  | 'refunded'

export interface OrderQueryParams extends Partial<PaginationParams> {
  status?: OrderStatus
  dateRange?: [string, string]
  keyword?: string
}
