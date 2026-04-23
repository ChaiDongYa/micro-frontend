<template>
  <div class="home">
    <h1>欢迎使用微前端管理系统</h1>
    <div class="quick-links">
      <router-link to="/dashboard" class="link-card">
        <h3>仪表盘</h3>
        <p>查看数据概览</p>
      </router-link>
      <router-link to="/order" class="link-card">
        <h3>订单管理</h3>
        <p>管理所有订单</p>
      </router-link>
      <router-link to="/user" class="link-card">
        <h3>用户管理</h3>
        <p>管理系统用户</p>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding: 40px;
  text-align: center;
}
.home h1 {
  margin-bottom: 40px;
  font-size: 28px;
  color: #1a1a1a;
}
.quick-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  max-width: 900px;
  margin: 0 auto;
}
.link-card {
  padding: 32px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  text-decoration: none;
  transition: all 0.3s;
}
.link-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}
.link-card h3 {
  margin: 0 0 8px;
  color: #1a1a1a;
}
.link-card p {
  margin: 0;
  color: #999;
  font-size: 14px;
}
</style>
