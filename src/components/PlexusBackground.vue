<!-- src/components/PlexusBackground.vue -->
<template>
  <canvas ref="canvasEl" class="plexus-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const canvasEl = ref(null);

onMounted(() => {
  const canvas = canvasEl.value;
  const ctx = canvas.getContext('2d');
  let parent = canvas.parentElement;

  canvas.width = parent.offsetWidth;
  canvas.height = parent.offsetHeight;

  const dots = {
    nb: 250,
    distance: 100,
    d_radius: 150,
    array: []
  };

  function Dot() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = -0.5 + Math.random();
    this.vy = -0.5 + Math.random();
    this.radius = Math.random() * 2;
  }

  Dot.prototype = {
    create: function() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
      ctx.fill();
    },

    animate: function() {
      for (let i = 0; i < dots.nb; i++) {
        const dot = dots.array[i];

        if (dot.y < 0 || dot.y > canvas.height) {
          dot.vx = dot.vx;
          dot.vy = -dot.vy;
        } else if (dot.x < 0 || dot.x > canvas.width) {
          dot.vx = -dot.vx;
          dot.vy = dot.vy;
        }
        dot.x += dot.vx;
        dot.y += dot.vy;
      }
    },

    line: function() {
      for (let i = 0; i < dots.nb; i++) {
        for (let j = 0; j < dots.nb; j++) {
          const i_dot = dots.array[i];
          const j_dot = dots.array[j];

          const x_diff = i_dot.x - j_dot.x;
          const y_diff = i_dot.y - j_dot.y;
          const distance = Math.sqrt(x_diff * x_diff + y_diff * y_diff);

          if (distance < dots.distance) {
            const opacity = 1 - distance / dots.distance;
            ctx.beginPath();
            ctx.moveTo(i_dot.x, i_dot.y);
            ctx.lineTo(j_dot.x, j_dot.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.stroke();
            ctx.closePath();
          }
        }
      }
    }
  };

  function createDots() {
    for (let i = 0; i < dots.nb; i++) {
      dots.array.push(new Dot());
    }
  }

  function drawDots() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'; // Dot color
    for (let i = 0; i < dots.nb; i++) {
      dots.array[i].create();
    }
    dots.array[0].line();
    dots.array[0].animate();
  }

  createDots();
  const interval = setInterval(drawDots, 1000 / 30);

  const handleResize = () => {
    parent = canvas.parentElement;
    canvas.width = parent.offsetWidth;
    canvas.height = parent.offsetHeight;
  };
  
  window.addEventListener('resize', handleResize);

  onUnmounted(() => {
    clearInterval(interval);
    window.removeEventListener('resize', handleResize);
  });
});
</script>

<style scoped>
.plexus-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}
</style>