<template>
  <router-view v-slot="{ Component }">
    <transition name="slide-fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup lang="ts">
// App.vue 作为根组件，只需要渲染 router-view
</script>

<style>
/* 全局样式已在 theme.scss 中定义 */
#app {
  width: 100%;
  height: 100%;
}
</style>
