<template>
  <div class="hub">
    <header class="hub-header">
      <h1>常用 UI 框架</h1>
      <p class="hub-desc">
        以下为 PC 与移动端常见组件库/设计体系的官方文档入口。因安全策略，多数站点无法在页面内嵌
        iframe，故通过本页汇总链接，在<strong>新标签页</strong>打开官网。
      </p>
    </header>

    <section
      v-for="block in sections"
      :key="block.title"
      class="hub-section"
    >
      <h2 class="section-title">{{ block.title }}</h2>
      <ul class="card-grid">
        <li v-for="item in block.items" :key="item.url" class="card">
          <div class="card-body">
            <h3 class="card-name">{{ item.name }}</h3>
            <p v-if="item.desc" class="card-desc">{{ item.desc }}</p>
            <p class="card-url">{{ displayHost(item.url) }}</p>
          </div>
          <div class="card-actions">
            <a
              :href="item.url"
              class="btn-open"
              target="_blank"
              rel="noopener noreferrer"
            >
              打开官网
            </a>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
type HubItem = { name: string; desc?: string; url: string };

type HubSection = { title: string; items: HubItem[] };

const sections: HubSection[] = [
  {
    title: "PC · Vue 组件库",
    items: [
      {
        name: "Ant Design Vue",
        desc: "企业级 UI（Vue 3）",
        url: "https://antdv.com/components/overview-cn",
      },
      {
        name: "Element Plus",
        desc: "基于 Vue 3 的桌面端组件库",
        url: "https://element-plus.org/zh-CN/",
      },
      {
        name: "Naive UI",
        desc: "Vue 3 组件库，主题可调",
        url: "https://www.naiveui.com/zh-CN/os-theme",
      },
      {
        name: "Arco Design Vue",
        desc: "字节 Arco Vue 版",
        url: "https://arco.design/vue/docs/start",
      },
      {
        name: "TDesign Vue Next",
        desc: "腾讯开源 Vue3 组件库",
        url: "https://tdesign.tencent.com/vue-next/overview",
      },
      {
        name: "Vuetify",
        desc: "Material Design for Vue",
        url: "https://vuetifyjs.com/en/",
      },
    ],
  },
  {
    title: "PC · React / 通用",
    items: [
      {
        name: "Ant Design",
        desc: "React 企业级 UI",
        url: "https://ant.design/components/overview-cn/",
      },
      {
        name: "MUI (Material UI)",
        desc: "React 组件库",
        url: "https://mui.com/material-ui/getting-started/",
      },
      {
        name: "Chakra UI",
        desc: "React 模块化组件",
        url: "https://chakra-ui.com/",
      },
      {
        name: "shadcn/ui",
        desc: "基于 Radix + Tailwind 的复制粘贴式组件",
        url: "https://ui.shadcn.com/",
      },
    ],
  },
  {
    title: "移动端 H5",
    items: [
      {
        name: "Vant",
        desc: "轻量、可靠的移动端 Vue 组件库",
        url: "https://vant-ui.github.io/vant/#/zh-CN",
      },
      {
        name: "NutUI",
        desc: "京东风格 Vue 移动端组件库",
        url: "https://nutui.jd.com/",
      },
      {
        name: "Varlet",
        desc: "Material Design 移动端 Vue3",
        url: "https://varletjs.org/#/zh-CN/index",
      },
      {
        name: "Ant Design Mobile",
        desc: "蚂蚁移动端 React 组件",
        url: "https://mobile.ant.design/zh",
      },
      {
        name: "TDesign Mobile Vue",
        desc: "腾讯移动端 Vue 组件",
        url: "https://tdesign.tencent.com/mobile-vue/overview",
      },
      {
        name: "Ionic",
        desc: "跨平台移动 UI（Vue/React/Angular）",
        url: "https://ionicframework.com/docs/components",
      },
    ],
  },
];

function displayHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
</script>

<style scoped>
.hub {
  max-width: 1100px;
  margin: 0 auto;
  padding: 8px 0 40px;
}
.hub-header {
  margin-bottom: 28px;
}
.hub-header h1 {
  margin: 0 0 10px;
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
}
.hub-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: #595959;
}
.hub-section {
  margin-bottom: 32px;
}
.section-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}
.card-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
.card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.card:hover {
  border-color: #d9e8ff;
  box-shadow: 0 4px 14px rgba(22, 119, 255, 0.08);
}
.card-body {
  padding: 16px 16px 8px;
  flex: 1;
}
.card-name {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
}
.card-desc {
  margin: 0 0 8px;
  font-size: 13px;
  color: #8c8c8c;
  line-height: 1.5;
}
.card-url {
  margin: 0;
  font-size: 12px;
  color: #bfbfbf;
  word-break: break-all;
}
.card-actions {
  padding: 12px 16px 16px;
}
.btn-open {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 8px 14px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  background: #1677ff;
  border-radius: 8px;
  text-decoration: none;
  transition: background 0.2s;
}
.btn-open:hover {
  background: #4096ff;
}
</style>
