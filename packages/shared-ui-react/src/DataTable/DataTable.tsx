import type { ReactNode } from 'react'
import './DataTable.css'

export type Column<T = Record<string, unknown>> = {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
  /** 自定义单元格，等价 Vue 的 #cell-{key} */
  render?: (value: unknown, row: T) => ReactNode
}

export type Pagination = {
  page: number
  pageSize: number
  total: number
}

export type DataTableProps<T = Record<string, unknown>> = {
  columns: Column<T>[]
  data: T[]
  loading?: boolean
  rowKey?: keyof T & string
  pagination?: Pagination
  search?: ReactNode
  onPageChange?: (page: number) => void
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading = false,
  rowKey,
  pagination,
  search,
  onPageChange
}: DataTableProps<T>) {
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1

  const rowId = (row: T, index: number) => {
    if (rowKey && row[rowKey] != null) return String(row[rowKey])
    return String(index)
  }

  return (
    <div className="data-table">
      {search ? <div className="table-search">{search}</div> : null}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    width: col.width,
                    textAlign: col.align || 'left'
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="loading-cell">
                  <span className="loading-spinner" />
                  加载中...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="empty-cell">
                  暂无数据
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr key={rowId(row, index)}>
                  {columns.map((col) => {
                    const value = row[col.key as keyof T]
                    const cell =
                      col.render?.(value as unknown, row) ?? String(value ?? '')
                    return (
                      <td
                        key={col.key}
                        style={{ textAlign: col.align || 'left' }}
                      >
                        {cell}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pagination ? (
        <div className="table-pagination">
          <span className="total">共 {pagination.total} 条</span>
          <div className="page-buttons">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              上一页
            </button>
            <span className="current">
              {pagination.page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              下一页
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
