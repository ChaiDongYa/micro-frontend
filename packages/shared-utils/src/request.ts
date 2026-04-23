import axios, {
  type AxiosResponse,
  type InternalAxiosRequestConfig
} from 'axios'
import type { ApiResponse } from '@project/shared-types'

const TOKEN_KEY = 'auth_token'
const REFRESH_KEY = 'refresh_token'

export const tokenManager = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setRefresh: (token: string) => localStorage.setItem(REFRESH_KEY, token),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
  }
}

export function createRequest(init?: {
  baseURL?: string
  timeout?: number
  token?: string
}) {
  const instance = axios.create({
    baseURL: init?.baseURL || '/api',
    timeout: init?.timeout || 15000,
    headers: { 'Content-Type': 'application/json' }
  })

  let isRefreshing = false
  let pendingRequests: ((token: string) => void)[] = []

  instance.interceptors.request.use((req) => {
    const cfg = req as InternalAxiosRequestConfig & { token?: string }
    const token = init?.token || tokenManager.get()
    if (token) {
      cfg.headers = cfg.headers || {}
      cfg.headers.Authorization = `Bearer ${token}`
    }
    return req
  })

  instance.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
      const { code, message, data } = response.data
      if (code === 0 || code === 200) return data as any
      if (code === 401) {
        const refreshToken = tokenManager.getRefresh()
        if (refreshToken && !isRefreshing) {
          isRefreshing = true
          return axios
            .post<ApiResponse<{ token: string }>>('/api/auth/refresh', {
              refreshToken
            })
            .then((res) => {
              const newToken = res.data.data?.token
              if (newToken) {
                tokenManager.set(newToken)
                pendingRequests.forEach((cb) => cb(newToken))
                pendingRequests = []
                const r = response.config
                r.headers = r.headers || {}
                r.headers.Authorization = `Bearer ${newToken}`
                return instance.request(r)
              }
              return Promise.reject(new Error('刷新失败'))
            })
            .catch(() => {
              tokenManager.clear()
              if (typeof window !== 'undefined') {
                window.location.href = '/login'
              }
              return Promise.reject(new Error('未授权'))
            })
            .finally(() => {
              isRefreshing = false
            })
        }
        if (isRefreshing) {
          return new Promise<unknown>((resolve) => {
            pendingRequests.push((token: string) => {
              const r = response.config
              r.headers = r.headers || {}
              r.headers.Authorization = `Bearer ${token}`
              resolve(instance.request(r))
            })
          })
        }
      }
      return Promise.reject(new Error(message || '请求失败'))
    },
    (error) => Promise.reject(error)
  )
  return instance
}

export const request = createRequest()
