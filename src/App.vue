<script setup>
import { computed } from 'vue'; // <--- THIS WAS THE MISSING PIECE
import { RouterLink, RouterView } from 'vue-router';
import Chatbot from './components/Chatbot.vue';
import { useTheme } from './composables/useTheme';

// Initialize our theme logic. This part was already correct.
const { theme, toggleTheme } = useTheme();

// Create the computed property that is true when the theme is 'dark'.
// This will now work because `computed` is imported.
const isDarkMode = computed(() => theme.value === 'dark');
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

    <footer class="footer-command-center">
      <div class="container">
        <div class="footer-main-content">
          <div class="footer-info">
            <h5>NIFTRON</h5>
            <span>AI-Powered Market Insights</span>
          </div>
          <div class="footer-nav">
            <h5>Navigate</h5>
            <!-- Using RouterLink for internal navigation is slightly better practice -->
            <RouterLink to="/">Dashboard</RouterLink>
            <RouterLink to="/performance">Performance</RouterLink>
          </div>
          <div class="footer-status">
            <h5>Status</h5>
            <!-- Note: The status text is currently static. This could be a future feature. -->
            <span>Last Update: 1 hour ago <span class="status-dot"></span></span>
          </div>
          <div class="footer-controls">
            <h5>Theme</h5>
            <label class="theme-switch">
              <!--
                - :checked binds the checkbox state to our isDarkMode property.
                - @change calls the toggleTheme function when the switch is clicked.
              -->
              <input type="checkbox" :checked="isDarkMode" @change="toggleTheme">
              <span class="slider"></span>
            </label>
          </div>
        </div>
        <div class="footer-bottom-bar">
          <span>&copy; {{ new Date().getFullYear() }} NIFTRON Project. Not Financial Advice.</span>
          <a href="https://github.com/SachinChandra2022/niftron-frontend" target="_blank" rel="noopener noreferrer">View Source on GitHub</a>
        </div>
      </div>
    </footer>

    <!-- Your Chatbot component -->
    <Chatbot />
  </div>
</template>

<!-- You can add component-specific styles here if needed -->
<style scoped>
/* Scoped styles for App.vue if you have any */
</style>