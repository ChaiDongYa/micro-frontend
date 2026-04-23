import { request } from '@project/shared-utils'
import type {
  UserInfo,
  LoginParams,
  LoginResult,
  PaginatedData,
  PaginationParams
} from '@project/shared-types'

export const userApi = {
  login(data: LoginParams) {
    return request.post<any, LoginResult>('/auth/login', data)
  },
  logout() {
    return request.post('/auth/logout')
  },
  getUserInfo() {
    return request.get<any, UserInfo>('/user/info')
  },
  getList(
    params: PaginationParams & { keyword?: string; role?: string }
  ) {
    return request.get<any, PaginatedData<UserInfo>>('/user/list', { params })
  },
  getDetail(id: string) {
    return request.get<any, UserInfo>(`/user/${id}`)
  },
  create(data: Partial<UserInfo>) {
    return request.post('/user', data)
  },
  update(id: string, data: Partial<UserInfo>) {
    return request.put(`/user/${id}`, data)
  },
  delete(id: string) {
    return request.delete(`/user/${id}`)
  },
  resetPassword(id: string) {
    return request.post(`/user/${id}/reset-password`)
  }
}
