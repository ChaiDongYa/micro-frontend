import './StatusTag.css'

export type StatusTagType =
  | 'success'
  | 'warning'
  | 'error'
  | 'default'
  | 'processing'

export type StatusTagProps = {
  label: string
  type: StatusTagType
}

export function StatusTag({ label, type }: StatusTagProps) {
  return (
    <span className={`status-tag status-${type}`}>
      <span className="dot" />
      {label}
    </span>
  )
}
