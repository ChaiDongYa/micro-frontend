import type { ReactNode } from 'react'
import './PageContainer.css'

export type Breadcrumb = { label: string; path?: string }

export type PageContainerProps = {
  title?: string
  description?: string
  breadcrumbs?: Breadcrumb[]
  /** 等价 Vue 插槽 header */
  header?: ReactNode
  /** 等价 Vue 插槽 actions */
  actions?: ReactNode
  children?: ReactNode
  onNavigate?: (path: string) => void
}

export function PageContainer({
  title,
  description,
  breadcrumbs = [],
  header,
  actions,
  children,
  onNavigate
}: PageContainerProps) {
  const showHeader = Boolean(title || header || actions || description)

  return (
    <div className="page-container">
      {showHeader ? (
        <div className="page-header">
          <div className="page-header-left">
            {title ? <h2 className="page-title">{title}</h2> : null}
            {description ? <p className="page-desc">{description}</p> : null}
            {header}
          </div>
          <div className="page-header-right">{actions}</div>
        </div>
      ) : null}
      {breadcrumbs.length > 0 ? (
        <div className="page-breadcrumb">
          {breadcrumbs.map((item, index) => (
            <span key={`${item.label}-${index}`} className="breadcrumb-item">
              {item.path ? (
                <button
                  type="button"
                  onClick={() => onNavigate?.(item.path!)}
                >
                  {item.label}
                </button>
              ) : (
                <span>{item.label}</span>
              )}
              {index < breadcrumbs.length - 1 ? (
                <span className="separator">/</span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}
      <div className="page-body">{children}</div>
    </div>
  )
}
