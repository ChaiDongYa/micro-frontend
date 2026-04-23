export interface UserInfo {
  id: string
  username: string
  name: string
  email: string
  phone: string
  avatar: string
  role: UserRole
  department: string
  status: 'active' | 'inactive' | 'banned'
  createdAt: string
  updatedAt: string
}

export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer'

export interface LoginParams {
  username: string
  password: string
  captcha?: string
}

export interface LoginResult {
  token: string
  refreshToken: string
  expiresIn: number
  user: UserInfo
}
