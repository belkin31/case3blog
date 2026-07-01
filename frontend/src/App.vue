<script setup>
import Navbar from './components/Navbar.vue';
</script>

<template>
  <div class="app-shell">
    <Navbar />
    <main class="container main-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.main-content {
  padding: 2rem 0 3rem;
}
</style>
