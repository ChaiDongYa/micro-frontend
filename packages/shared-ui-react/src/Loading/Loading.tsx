import './Loading.css'

/** `global`：fixed 全视口；`container`：absolute 铺满父节点（父级需非 static 定位） */
export type LoadingMode = 'global' | 'container'

export type LoadingProps = {
  visible: boolean
  message?: string
  mode?: LoadingMode
}

export function Loading({
  visible,
  message,
  mode = 'global'
}: LoadingProps) {
  if (!visible) return null
  const overlayClass =
    mode === 'container'
      ? 'loading-overlay loading-overlay--container'
      : 'loading-overlay loading-overlay--global'
  return (
    <div className={overlayClass}>
      <div className="loading-box">
        <div className="spinner" />
        {message ? <p>{message}</p> : null}
      </div>
    </div>
  )
}
