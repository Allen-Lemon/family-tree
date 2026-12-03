<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
// Element Plus full install was removed for on-demand import; the zh-cn locale
// now flows through ElConfigProvider instead of app.use(ElementPlus, { locale }).
import zhCn from 'element-plus/es/locale/lang/zh-cn'
</script>
