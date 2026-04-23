export const storage = {
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const val = localStorage.getItem(key)
      if (val === null) return defaultValue ?? null
      return JSON.parse(val)
    } catch {
      return defaultValue ?? null
    }
  },
  set(key: string, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('[Storage] 写入失败', e)
    }
  },
  remove(key: string) {
    localStorage.removeItem(key)
  },
  clear() {
    localStorage.clear()
  }
}

export const session = {
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const val = sessionStorage.getItem(key)
      if (val === null) return defaultValue ?? null
      return JSON.parse(val)
    } catch {
      return defaultValue ?? null
    }
  },
  set(key: string, value: any) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('[Session] 写入失败', e)
    }
  },
  remove(key: string) {
    sessionStorage.removeItem(key)
  }
}
