import { ref, watch, onMounted } from 'vue';

export function useTheme() {
  // Create a reactive reference for the theme, defaulting to 'light'
  const theme = ref('light');

  // Function to toggle between 'light' and 'dark'
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  };

  // Watch for changes in the theme and apply side effects
  watch(theme, (newTheme) => {
    // Set a data-theme attribute on the <body> tag
    document.body.setAttribute('data-theme', newTheme);
    // Save the user's preference to localStorage
    localStorage.setItem('theme', newTheme);
  });

  // onMounted hook to set the initial theme when the app loads
  onMounted(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
      // If the user has a saved preference, use it
      theme.value = savedTheme;
    } else if (prefersDark) {
      // Otherwise, if their OS is set to dark mode, respect it
      theme.value = 'dark';
    }
    // If neither, the 'light' default is used.
    
    // Set the initial attribute on the body
    document.body.setAttribute('data-theme', theme.value);
  });

  // Expose the theme and the toggle function
  return {
    theme,
    toggleTheme,
  };
}