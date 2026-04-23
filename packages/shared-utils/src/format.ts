import dayjs from 'dayjs'

export function formatMoney(
  amount: number,
  options?: { currency?: string; precision?: number; separator?: string }
): string {
  const { currency = '¥', precision = 2, separator = ',' } = options || {}
  const fixed = amount.toFixed(precision)
  const [int, dec] = fixed.split('.')
  const formatted = int.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return `${currency}${formatted}${dec ? '.' + dec : ''}`
}

export function formatDate(
  date: string | Date | number,
  format = 'YYYY-MM-DD HH:mm:ss'
): string {
  return dayjs(date).format(format)
}

export function timeAgo(date: string | Date): string {
  const diff = dayjs().diff(dayjs(date), 'second')
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
  if (diff < 2592000) return `${Math.floor(diff / 86400)}天前`
  return dayjs(date).format('YYYY-MM-DD')
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

export function maskPhone(phone: string): string {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

export function maskIdCard(id: string): string {
  return id.replace(/(\d{4})\d{10}(\d{4})/, '$1**********$2')
}
