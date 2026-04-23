import { request } from '@project/shared-utils'
import type {
  OrderInfo,
  OrderQueryParams,
  PaginatedData
} from '@project/shared-types'

export const orderApi = {
  getList(params: OrderQueryParams) {
    return request.get<any, PaginatedData<OrderInfo>>('/order/list', { params })
  },
  getDetail(id: string) {
    return request.get<any, OrderInfo>(`/order/${id}`)
  },
  create(data: Partial<OrderInfo>) {
    return request.post('/order', data)
  },
  update(id: string, data: Partial<OrderInfo>) {
    return request.put(`/order/${id}`, data)
  },
  cancel(id: string) {
    return request.post(`/order/${id}/cancel`)
  },
  refund(id: string) {
    return request.post(`/order/${id}/refund`)
  },
  export(params: OrderQueryParams) {
    return request.get('/order/export', { params, responseType: 'blob' })
  }
}
