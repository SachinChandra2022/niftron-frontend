<script setup>
import { ref, computed, onMounted } from 'vue';
import LineChart from '../components/LineChart.vue';
import { useTilt } from '../composables/useTilt.js';
import { useTheme } from '../composables/useTheme.js';
import { Chart as ChartJS, Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler);

// --- State & Logic ---
const isLoading = ref(true);
const equityChartProps = ref(null);
const drawdownChartProps = ref(null);
const error = ref(null);

// --- Theme Logic ---
const { theme } = useTheme();
const isDarkMode = computed(() => theme.value === 'dark');

// --- Refs for Tilt Effect ---
const card1 = ref(null);
const card2 = ref(null);
const card3 = ref(null);
const { transform: transform1 } = useTilt(card1);
const { transform: transform2 } = useTilt(card2);
const { transform: transform3 } = useTilt(card3);

// --- Lifecycle & Data Fetching ---
onMounted(async () => {
  try {
    const response = await fetch('/chart-data.json');
    if (!response.ok) throw new Error('chart-data.json not found. Please ensure it exists in the /public folder.');
    const data = await response.json();

    // Helper functions for data calculation
    const calculateCumulative = (returns) => {
      let cumulative = [1];
      returns.forEach(r => cumulative.push(cumulative[cumulative.length - 1] * (1 + (r || 0))));
      return cumulative.slice(1);
    };
    const calculateDrawdown = (returns) => {
      let cumulative = [1];
      returns.forEach(r => cumulative.push(cumulative[cumulative.length - 1] * (1 + (r || 0))));
      cumulative = cumulative.slice(1);
      let peak = 1;
      return cumulative.map(val => {
          peak = Math.max(peak, val);
          return ((val - peak) / peak) * 100;
      });
    };
    
    // Chart data definitions
    const equityData = {
      labels: data.dates,
      datasets: [
        { label: 'Learned Ensemble (LEM)', data: calculateCumulative(data.lem_returns), borderColor: '#3b82f6', tension: 0.1, pointRadius: 0, borderWidth: 2 },
        { label: 'Simple Heuristic (SHE)', data: calculateCumulative(data.she_returns), borderColor: '#10b981', tension: 0.1, pointRadius: 0, borderWidth: 2 },
        { label: 'NIFTY 50 Benchmark', data: calculateCumulative(data.benchmark_returns), borderColor: '#6b7280', tension: 0.1, pointRadius: 0, borderWidth: 2 },
      ],
    };
    const drawdownData = {
      labels: data.dates,
      datasets: [
        { label: 'Learned Ensemble (LEM)', data: calculateDrawdown(data.lem_returns), borderColor: '#3b82f6', tension: 0.1, pointRadius: 0, borderWidth: 2, fill: true, backgroundColor: '#3b82f620' },
        { label: 'Simple Heuristic (SHE)', data: calculateDrawdown(data.she_returns), borderColor: '#10b981', tension: 0.1, pointRadius: 0, borderWidth: 2 },
        { label: 'NIFTY 50 Benchmark', data: calculateDrawdown(data.benchmark_returns), borderColor: '#6b7280', tension: 0.1, pointRadius: 0, borderWidth: 2 },
      ]
    };

    // Calculate dynamic axis limits
    const allEquityValues = equityData.datasets.flatMap(d => d.data);
    const equityMin = Math.min(...allEquityValues);
    const equityMax = Math.max(...allEquityValues);
    const allDrawdownValues = drawdownData.datasets.flatMap(d => d.data);
    const drawdownMin = Math.min(...allDrawdownValues);

    // Set chart props
    equityChartProps.value = {
      data: equityData,
      options: chartOptions('Growth of $1 Investment', false, equityMin, equityMax)
    };
    drawdownChartProps.value = {
      data: drawdownData,
      options: chartOptions('Drawdown (%)', true, drawdownMin, 0)
    };
  } catch (e) {
    error.value = e.message;
  } finally {
    isLoading.value = false;
  }
});

// --- Chart Options ---
const chartOptions = (title, isPercentage = false, suggestedMin = null, suggestedMax = null) => {
  const textColor = computed(() => isDarkMode.value ? '#d1d5db' : '#6b7280');
  const gridColor = computed(() => isDarkMode.value ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)');
  const titleColor = computed(() => isDarkMode.value ? 'white' : '#111827');

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: textColor.value, font: { size: 12 } } },
      title: { display: true, text: title, color: titleColor.value, font: { size: 16, weight: '600' } }
    },
    scales: {
      x: {
        ticks: { color: textColor.value, maxRotation: 45, minRotation: 45, autoSkip: true, maxTicksLimit: 20 },
        grid: { color: gridColor.value }
      },
      y: {
        ticks: { color: textColor.value, callback: (value) => isPercentage ? `${Number(value).toFixed(0)}%` : Number(value).toFixed(2) },
        grid: { color: gridColor.value }
      },
    },
  };

  if (suggestedMin !== null && isFinite(suggestedMin)) {
    const padding = Math.abs((suggestedMax - suggestedMin) * 0.05);
    options.scales.y.suggestedMin = suggestedMin - padding;
  }
  if (suggestedMax !== null && isFinite(suggestedMax)) {
    const padding = Math.abs((suggestedMax - suggestedMin) * 0.05);
    options.scales.y.suggestedMax = suggestedMax + padding;
  }
  return options;
};
</script>

<template>
  <div class="performance-page">
    <div class="container content-container">
      
      <div class="header-section">
        <h1 class="page-title">Performance Analysis</h1>
        <p class="page-subtitle">A visual breakdown of strategy performance during the out-of-sample backtest period.</p>
      </div>

      <div v-if="isLoading" class="loading-container">
        <div class="spinner"></div>
        <p>Analyzing Backtest Data...</p>
      </div>
      
      <div v-else-if="error" class="error-state">
        <strong>Error:</strong> {{ error }}
      </div>
      
      <div v-else class="cards-grid">
        
        <div class="card" ref="card1" :style="{ transform: transform1 }">
          <h2 class="card-title">Equity Curve (Cumulative Returns)</h2>
          <div class="chart-container">
            <LineChart v-if="equityChartProps" v-bind="equityChartProps" />
          </div>
        </div>

        <div class="card" ref="card2" :style="{ transform: transform2 }">
          <h2 class="card-title">Drawdown from Peak Equity</h2>
          <div class="chart-container">
            <LineChart v-if="drawdownChartProps" v-bind="drawdownChartProps" />
          </div>
        </div>

        <div class="card" ref="card3" :style="{ transform: transform3 }">
          <h2 class="card-title">LEM Feature Importance</h2>
          <div class="image-container">
            <!-- The class is now permanent, but the styles inside are conditional -->
            <img 
              src="/feature_importance.png" 
              alt="Feature Importance Chart"
              class="feature-importance-image"
            />
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
/* --- Main Page Layout --- */
.performance-page {
  padding: 4rem 1rem 6rem 1rem;
  min-height: 100vh;
  width: 100%;
}
.content-container {
  width: 100%;
  max-width: 1200px; 
  margin: 0 auto;
}
.header-section {
  text-align: center;
  margin-bottom: 4rem;
}
.page-title {
  font-size: 3rem;
  font-weight: 800;
  color: var(--text-light);
  line-height: 1.1;
}
.page-subtitle {
  font-size: 1.125rem;
  color: var(--text-muted);
  margin-top: 1rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

/* --- Card Grid Layout --- */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2.5rem;
}

/* --- Card Styling --- */
.card {
  background-color: var(--surface-light); 
  border: 1px solid var(--border-color);
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  transition: all 0.1s ease-out;
}
body[data-theme="dark"] .card {
  background-color: rgba(31, 41, 55, 0.5); 
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}
.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: var(--text-light);
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
}
.chart-container, .image-container {
  height: 24rem;
}

/* --- Image Container & THEME FIX --- */
.image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 0.5rem;
  padding: 1rem;
}

.feature-importance-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 0.5rem;
  /* FIX: Set the default state for light mode */
  mix-blend-mode: normal;
  filter: none;
  transition: filter 0.5s ease; /* Smooth transition when theme changes */
}

body[data-theme="dark"] .feature-importance-image {
  /* FIX: Apply the special effects ONLY in dark mode */
  filter: invert(1) hue-rotate(180deg);
  mix-blend-mode: screen;
}

/* --- Loading and Error State Styling --- */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6rem 0;
  color: var(--text-muted);
  font-size: 1.125rem;
}
.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--text-muted);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1.5rem;
}
@keyframes spin { to { transform: rotate(360deg); } }
.error-state {
  color: #fca5a5; 
  background-color: rgba(153, 27, 27, 0.3);
  padding: 1.5rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(252, 165, 165, 0.3);
  text-align: center;
}
</style>