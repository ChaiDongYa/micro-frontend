import { useState } from "react";
import {
  openGlobalDialog,
  showGlobalLoading,
  hideGlobalLoading,
} from "@project/shared-utils";
import {
  PageContainer,
  StatusTag,
  DataTable,
  Loading,
  type Column,
} from "@project/shared-ui-react";

type DemoRow = { id: string; name: string; amount: number };

const demoData: DemoRow[] = [
  { id: "1", name: "示例订单 A", amount: 199 },
  { id: "2", name: "示例订单 B", amount: 88 },
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const columns: Column<DemoRow>[] = [
    { key: "name", title: "名称" },
    {
      key: "amount",
      title: "金额",
      align: "right",
      render: (v: unknown) => `¥${Number(v).toFixed(2)}`,
    },
    {
      key: "id",
      title: "状态",
      render: (_value: unknown, row: DemoRow) =>
        row.id === "1" ? (
          <StatusTag label="已完成" type="success" />
        ) : (
          <StatusTag label="处理中" type="processing" />
        ),
    },
  ];

  return (
    <PageContainer
      title="React Demo"
      description="路由前缀 /react-demo，由主应用无界加载；以下为 shared-ui-react 组件示例。"
      breadcrumbs={[{ label: "首页", path: "/" }, { label: "React Demo" }]}
      onNavigate={(path: string) => {
        if (path === "/")
          window.parent?.postMessage?.({ type: "navigate", path }, "*");
      }}
      actions={
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-primary ds-token-btn"
            onClick={() =>
              openGlobalDialog({
                title: "来自 React 子应用",
                message: "通过 shared-utils → 主应用全局弹窗。",
              })
            }
          >
            打开主应用全局弹窗
          </button>
          <button
            type="button"
            className="btn-primary ds-token-btn"
            onClick={() => {
              showGlobalLoading("主应用全屏 Loading（盖住侧栏与顶栏）…");
              window.setTimeout(() => hideGlobalLoading(), 2200);
            }}
          >
            主应用全屏 Loading 2s
          </button>
        </div>
      }
    >
      <Loading visible={loading} message="演示加载…" />
      <p style={{ marginBottom: 16 }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setLoading((v) => !v);
            setTimeout(() => {
              setLoading((v) => !v);
            }, 1000);
          }}
        >
          切换 Loading 覆盖层
        </button>
      </p>
      <DataTable<DemoRow>
        columns={columns}
        data={demoData}
        rowKey="id"
        pagination={{ page: 1, pageSize: 10, total: demoData.length }}
        onPageChange={() => {}}
      />
    </PageContainer>
  );
}
