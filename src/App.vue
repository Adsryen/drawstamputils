<script setup lang="ts">
import StampWorkspace from './components/editor/StampWorkspace.vue'
</script>

<template>
  <div class="app-root">
    <div class="demo-wrapper">
      <StampWorkspace />
    </div>
  </div>
</template>

<style scoped>
.app-root {
  width: 100%;
  height: 100vh;
  height: 100dvh;
  display: flex;
  padding: 0;
  background-color: #f5f5f5;
  box-sizing: border-box;
  overflow: hidden;
}

.demo-wrapper {
  width: 100%;
  height: 100%;
  max-width: none;
}
</style>
