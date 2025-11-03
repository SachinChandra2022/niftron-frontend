<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import PlexusBackground from '../components/PlexusBackground.vue';

// --- State & Logic ---
const scrollY = ref(0);
const recommendationsData = ref(null);
const isLoading = ref(true);
const error = ref(null);
const randomFact = ref('');
const activeTab = ref('LEM'); // 'LEM' or 'SHE'
const isRefreshing = ref(false);

// --- Lifecycle Hooks & Methods ---
onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  fetchRecommendations();

  const financialFacts = [
    "The NYSE started under a buttonwood tree in 1792.", "The Dutch East India Company was the first publicly traded company (1602).",
    "Apple Inc. was the first company to reach a $3 trillion market cap.", "Warren Buffett bought his first stock at age 11."
  ];
  randomFact.value = financialFacts[Math.floor(Math.random() * financialFacts.length)];
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});

const handleScroll = () => {
  scrollY.value = window.scrollY;
};

const fetchRecommendations = async () => {
  isLoading.value = true;
  error.value = null;
  try {
    const apiUrl = 'https://niftron-backend.onrender.com/api/v1/recommendations';
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`Network response was not ok: ${response.statusText}`);
    const data = await response.json();
    
    if (data && (data.lem_recommendations?.length > 0 || data.she_recommendations?.length > 0)) {
      recommendationsData.value = data;
    } else {
      throw new Error("API returned no recommendations.");
    }

  } catch (e) {
    error.value = e;
  } finally {
    isLoading.value = false;
  }
};

const handleRefresh = async () => {
  isRefreshing.value = true;
  try {
    const response = await fetch('https://niftron-backend.onrender.com/api/v1/run-analysis', { method: 'POST' });
    if (!response.ok) throw new Error("Failed to trigger analysis.");
    
    setTimeout(() => {
      fetchRecommendations();
      isRefreshing.value = false;
    }, 3000); // Wait 3 seconds for analysis to run

  } catch (e) {
    error.value = e;
    isRefreshing.value = false;
  }
};

// --- Computed Properties for each table ---
const formattedLemRows = computed(() => {
  return recommendationsData.value?.lem_recommendations.map(row => ({
    ...row,
    score: row.score.toFixed(2)
  })) || [];
});
const formattedSheRows = computed(() => {
  return recommendationsData.value?.she_recommendations.map(row => ({
    ...row,
    score: row.score.toFixed(2)
  })) || [];
});
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section" :style="{ opacity: 1 - scrollY / 300 }">
      <PlexusBackground />
      <div class="hero-gradient-overlay" />
      <div class="hero-content">
        <h1 class="hero-title">Learning the Market's Rhythm</h1>
        <p class="hero-subtitle">AI-Powered Insights for the NIFTY 50</p>
        <div v-if="randomFact" class="fact-box">
          <p class="fact-text"><span class="label">Did you know?</span> {{ randomFact }}</p>
        </div>
      </div>
    </section>

    <!-- Spacer -->
    <div style="height: 100vh;"></div>

    <!-- Dashboard Content -->
    <div class="page-section">
      <div class="container">
        <div class="card">
          <!-- Card Header with Title, Date, Tabs, and Button -->
          <div class="card-header">
            <div>
              <h2 class="section-title">Top 5 Recommendations</h2>
              <p v-if="recommendationsData" class="section-subtitle">
                Last Updated: {{ new Date(recommendationsData.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }}
              </p>
            </div>
            <div class="header-controls">
              <div class="tabs">
                <button @click="activeTab = 'LEM'" :class="{ 'active': activeTab === 'LEM' }">ML Model (LEM)</button>
                <button @click="activeTab = 'SHE'" :class="{ 'active': activeTab === 'SHE' }">Heuristic (SHE)</button>
              </div>
              <button @click="handleRefresh" :disabled="isRefreshing" class="refresh-button">
                <span v-if="isRefreshing">Refreshing...</span>
                <span v-else>Refresh</span>
              </button>
            </div>
          </div>

          <!-- Card Body -->
          <div class="card-body">
            <div v-if="isLoading" class="loading-state">Loading recommendations...</div>
            <div v-else-if="error" class="error-state">{{ error.message }}</div>
            <div v-else style="overflow-x: auto;">
              <!-- LEM Table -->
              <table v-show="activeTab === 'LEM'" class="data-table">
                <thead>
                  <tr><th>Rank</th><th>Symbol</th><th>Company</th><th style="text-align: right;">Score</th></tr>
                </thead>
                <tbody>
                  <tr v-for="row in formattedLemRows" :key="row.rank">
                    <td class="rank-cell">{{ row.rank }}</td>
                    <td class="symbol-cell">{{ row.symbol }}</td>
                    <td>{{ row.company_name }}</td>
                    <td class="score-cell">{{ row.score }}</td>
                  </tr>
                </tbody>
              </table>
              <!-- SHE Table -->
              <table v-show="activeTab === 'SHE'" class="data-table">
                <thead>
                  <tr><th>Rank</th><th>Symbol</th><th>Company</th><th style="text-align: right;">Score</th></tr>
                </thead>
                <tbody>
                  <tr v-for="row in formattedSheRows" :key="row.rank">
                    <td class="rank-cell">{{ row.rank }}</td>
                    <td class="symbol-cell">{{ row.symbol }}</td>
                    <td>{{ row.company_name }}</td>
                    <td class="score-cell">{{ row.score }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Scoped CSS for the new tabs and header controls */
.card-header {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  align-items: center;
}
.header-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}
.tabs {
  display: flex;
  background-color: #e5e7eb;
  border-radius: 999px;
  padding: 0.25rem;
}
.tabs button {
  border: none;
  background: none;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  color: #6b7280;
  white-space: nowrap;
}
.tabs button.active {
  background-color: white;
  color: #111827;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.refresh-button {
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0.5rem;
  padding: 0.7rem 1.2rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.refresh-button:hover { background-color: #2563eb; }
.refresh-button:disabled { background-color: #9ca3af; cursor: not-allowed; }
.card-body { padding: 0; }
.loading-state { text-align: center; padding: 4rem; color: var(--text-muted); }
.error-state { color: #991b1b; background-color: #fee2e2; padding: 1.5rem; }
</style>