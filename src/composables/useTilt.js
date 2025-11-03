// src/composables/useTilt.js
import { ref, onMounted, onUnmounted } from 'vue';

export function useTilt(elementRef) {
  const transform = ref('');

  const onMouseMove = (e) => {
    if (!elementRef.value) return;

    const rect = elementRef.value.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = elementRef.value.offsetWidth;
    const height = elementRef.value.offsetHeight;

    const rotateX = (y / height - 0.5) * -15; // Max 15 degree rotation
    const rotateY = (x / width - 0.5) * 15;

    transform.value = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
  };

  const onMouseLeave = () => {
    transform.value = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  };

  const fullOnMouseMove = (e) => {
    if (!elementRef.value) return;
    const rect = elementRef.value.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const width = elementRef.value.offsetWidth;
    const height = elementRef.value.offsetHeight;
    const rotateX = (y / height - 0.5) * -15;
    const rotateY = (x / width - 0.5) * 15;
    transform.value = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
  };
  const fullOnMouseLeave = () => {
    transform.value = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  };

  onMounted(() => {
    if (elementRef.value) {
      elementRef.value.addEventListener('mousemove', fullOnMouseMove);
      elementRef.value.addEventListener('mouseleave', fullOnMouseLeave);
    }
  });

  onUnmounted(() => {
    if (elementRef.value) {
      elementRef.value.removeEventListener('mousemove', onMouseMove);
      elementRef.value.removeEventListener('mouseleave', onMouseLeave);
    }
  });

  return { transform };
}