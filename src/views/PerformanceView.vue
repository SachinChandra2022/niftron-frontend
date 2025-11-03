<!-- src/views/PerformanceView.vue -->
<script setup>
import { ref, onMounted } from 'vue';
import LineChart from '../components/LineChart.vue';
import { useTilt } from '../composables/useTilt.js';
import PlexusBackground from '../components/PlexusBackground.vue';
import { Chart as ChartJS, Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler } from 'chart.js';

// The script block is the same as the last working version.
// No changes are needed here.
ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler);

// --- Reactive State ---
const isLoading = ref(true);
const equityChartProps = ref(null);
const drawdownChartProps = ref(null);
const error = ref(null);

// --- Refs for Tilt Effect ---
const card1 = ref(null);
const card2 = ref(null);
const card3 = ref(null);
const { transform: transform1 } = useTilt(card1);
const { transform: transform2 } = useTilt(card2);
const { transform: transform3 } = useTilt(card3);


onMounted(async () => {
  try {
    const response = await fetch('/chart-data.json');
    if (!response.ok) throw new Error('chart-data.json not found. Please run the backend asset generation script.');
    const data = await response.json();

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

    const allEquityValues = equityData.datasets.flatMap(d => d.data);
    const equityMin = Math.min(...allEquityValues);
    const equityMax = Math.max(...allEquityValues);
    const allDrawdownValues = drawdownData.datasets.flatMap(d => d.data);
    const drawdownMin = Math.min(...allDrawdownValues);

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

const chartOptions = (title, isPercentage = false, suggestedMin = null, suggestedMax = null) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' }, title: { display: true, text: title, font: { size: 16 } } },
    scales: {
      x: { ticks: { maxRotation: 45, minRotation: 45, autoSkip: true, maxTicksLimit: 20 } },
      y: { ticks: { callback: (value) => isPercentage ? `${Number(value).toFixed(0)}%` : Number(value).toFixed(2) } },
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
  <!-- Main wrapper with our dark theme class. Add position: relative. -->
  <div class="dark-page-wrapper" style="position: relative; overflow: hidden;">
    
    <!-- 2. ADD THE PLEXUS BACKGROUND COMPONENT HERE -->
    <PlexusBackground />
    <div class="hero-gradient-overlay" /> <!-- Optional: Adds a nice vignette effect -->

    <!-- This container holds the actual content and sits ON TOP of the background -->
    <div class="container" style="position: relative; z-index: 10;">
      <div style="text-align: center; margin-bottom: 3rem;">
        <h1 class="page-title">Performance Analysis</h1>
        <p class="page-subtitle">A visual breakdown of strategy performance during the out-of-sample backtest period.</p>
      </div>

      <div v-if="isLoading" style="text-align: center; color: var(--text-muted); padding: 4rem;">Loading chart data...</div>
      <div v-else-if="error" style="color: #991b1b; background-color: #fee2e2; padding: 1rem; border-radius: 0.5rem;">
        <strong>Error:</strong> {{ error }}
      </div>
      <div v-else style="display: flex; flex-direction: column; gap: 3rem;">
        
        <!-- Equity Curve Card -->
        <div class="card">
          <h2 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">Equity Curve (Cumulative Returns)</h2>
          <div style="height: 24rem;">
            <LineChart v-if="equityChartProps" v-bind="equityChartProps" />
          </div>
        </div>

        <!-- Drawdown Card -->
        <div class="card">
          <h2 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">Drawdown from Peak Equity</h2>
          <div style="height: 24rem;">
            <LineChart v-if="drawdownChartProps" v-bind="drawdownChartProps" />
          </div>
        </div>

        <!-- Feature Importance Card -->
        <div class="card">
          <h2 style="font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">LEM Feature Importance</h2>
          <img src="/feature_importance.png" alt="Feature Importance Chart" style="margin: 0 auto; border-radius: 0.5rem;" />
        </div>
      </div>
    </div>
  </div>
</template>