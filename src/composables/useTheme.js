import { ref, watch } from 'vue'

// index.html already applied the saved/system theme before first paint.
const theme = ref(document.documentElement.dataset.theme || 'light')

watch(theme, (value) => {
  document.documentElement.dataset.theme = value
  localStorage.setItem('theme', value)
})

export function useTheme() {
  const toggle = () => (theme.value = theme.value === 'dark' ? 'light' : 'dark')
  return { theme, toggle }
}
