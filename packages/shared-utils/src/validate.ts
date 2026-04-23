export function isPhone(value: string): boolean {
  return /^1[3-9]\d{9}$/.test(value)
}

export function isEmail(value: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
}

export function isIdCard(value: string): boolean {
  return /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/.test(
    value
  )
}

export function isUrl(value: string): boolean {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

export function checkPasswordStrength(password: string): {
  score: number
  label: string
} {
  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++
  const labels = ['极弱', '弱', '一般', '强', '非常强']
  return { score, label: labels[score] }
}

export function createRules() {
  return {
    required: (message = '此项为必填') => ({
      required: true,
      message,
      trigger: 'blur'
    }),
    phone: (message = '请输入正确的手机号') => ({
      validator: (_rule: any, value: string) => isPhone(value),
      message,
      trigger: 'blur'
    }),
    email: (message = '请输入正确的邮箱') => ({
      validator: (_rule: any, value: string) => isEmail(value),
      message,
      trigger: 'blur'
    }),
    maxLength: (max: number, message?: string) => ({
      max,
      message: message || `最多输入${max}个字符`,
      trigger: 'blur'
    })
  }
}
