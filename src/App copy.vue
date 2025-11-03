<!-- src/App.vue -->
<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div>
    <header class="app-header">
      <nav class="container app-nav">
        <RouterLink to="/" class="nav-brand">
          <img src="/logo.png" alt="NIFTRON Logo" class="nav-logo" />
          <span class="nav-brand-text">NIFTRON</span>
        </RouterLink>
        <div class="nav-links">
          <RouterLink to="/">Dashboard</RouterLink>
          <RouterLink to="/performance">Performance</RouterLink>
        </div>
      </nav>
    </header>
    
    <main>
      <RouterView />
    </main>
    
    <footer class="app-footer">
      <p>&copy; {{ new Date().getFullYear() }} NIFTRON Project. Built with Vue.js and FastAPI.</p>
    </footer>
  </div>
</template>