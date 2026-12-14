<script setup>
import { onMounted, ref } from 'vue'
import ChatWindow from './components/ChatWindow.vue'
import { getHealth, getModels } from './api/client.js'
import { useTheme } from './composables/useTheme.js'

const { theme, toggle } = useTheme()
const models = ref([])
const model = ref('')
const chunks = ref(null)
const offline = ref(false)

onMounted(async () => {
  try {
    chunks.value = (await getHealth()).chunks
    models.value = await getModels()
  } catch {
    offline.value = true
  }
})
</script>

<template>
  <div class="shell">
    <header>
      <div class="brand">
        <svg class="logo" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9" />
          <path d="M9 10h14M9 15h10M9 20h7" />
          <circle cx="23" cy="21" r="3.2" />
        </svg>
        <div>
          <h1>Knowledge Assistant</h1>
          <p class="status">
            <span class="dot" :class="{ off: offline }" />
            <template v-if="offline">API unavailable</template>
            <template v-else-if="chunks !== null">{{ chunks.toLocaleString() }} passages indexed · running locally</template>
            <template v-else>Connecting…</template>
          </p>
        </div>
      </div>

      <div class="tools">
        <label v-if="models.length > 1" class="model">
          <span class="sr-only">Model</span>
          <select v-model="model">
            <option value="">{{ models[0] }} (default)</option>
            <option v-for="m in models.slice(1)" :key="m" :value="m">{{ m }}</option>
          </select>
        </label>
        <button class="theme" :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`" @click="toggle">
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          <svg v-else viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
        </button>
      </div>
    </header>

    <ChatWindow :model="model" />
  </div>
</template>

<style scoped>
.shell {
  max-width: 820px;
  height: 100dvh;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 0 14px;
}
.brand { display: flex; align-items: center; gap: 12px; }
.logo { width: 40px; height: 40px; flex: none; }
.logo rect { fill: var(--user-bubble); }
.logo path { stroke: var(--highlight); stroke-width: 2.4; stroke-linecap: round; fill: none; }
.logo circle { fill: var(--highlight); }
h1 {
  margin: 0;
  font-family: var(--serif);
  font-weight: 600;
  font-size: 1.45rem;
  letter-spacing: -0.01em;
}
.status { margin: 0; font-size: 0.82rem; color: var(--ink-faint); display: flex; align-items: center; gap: 6px; }
.dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 0 var(--accent);
  animation: pulse 2.4s ease-out infinite;
}
.dot.off { background: var(--danger); animation: none; }
@keyframes pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent); }
  70%, 100% { box-shadow: 0 0 0 7px transparent; }
}
.tools { display: flex; align-items: center; gap: 8px; }
select {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 0.85rem;
}
.theme {
  width: 38px; height: 38px;
  display: grid; place-items: center;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s;
}
.theme:hover { transform: rotate(-12deg); border-color: var(--accent); }
.theme svg { width: 18px; height: 18px; fill: none; stroke: var(--ink); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
