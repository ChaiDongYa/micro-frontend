import { request } from '@project/shared-utils'

export interface DashboardOverview {
  todayOrders: number
  todayAmount: number
  totalUsers: number
  activeUsers: number
  pendingOrders: number
  completionRate: number
}

export interface ChartData {
  labels: string[]
  values: number[]
}

export const dashboardApi = {
  getOverview() {
    return request.get<any, DashboardOverview>('/dashboard/overview')
  },
  getOrderTrend(days = 7) {
    return request.get<any, ChartData>('/dashboard/order-trend', {
      params: { days }
    })
  },
  getRevenueTrend(days = 30) {
    return request.get<any, ChartData>('/dashboard/revenue-trend', {
      params: { days }
    })
  },
  getUserGrowth(days = 30) {
    return request.get<any, ChartData>('/dashboard/user-growth', {
      params: { days }
    })
  }
}
