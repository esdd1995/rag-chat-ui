<script setup>
import { computed, nextTick, ref } from 'vue'

const props = defineProps({ busy: Boolean })
const emit = defineEmits(['send'])
const maxDistance = defineModel('maxDistance', { type: Number, default: 0.6 })

const text = ref('')
const box = ref(null)
const showTuning = ref(false)

const strictness = computed(() => {
  const d = maxDistance.value
  return d <= 0.45 ? 'Strict' : d <= 0.7 ? 'Balanced' : 'Broad'
})

function grow() {
  const el = box.value
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 180) + 'px'
}

async function submit() {
  const q = text.value.trim()
  if (!q || props.busy) return
  emit('send', q)
  text.value = ''
  await nextTick()
  grow()
}

function onKey(e) {
  // Enter sends, Shift+Enter makes a new line. Ignore Enter while an IME is composing.
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    submit()
  }
}
</script>

<template>
  <form class="composer" @submit.prevent="submit">
    <div class="field">
      <textarea
        ref="box"
        v-model="text"
        rows="1"
        placeholder="Ask a question about your documents"
        aria-label="Your question"
        @input="grow"
        @keydown="onKey"
      />
      <button class="send" :disabled="busy || !text.trim()" aria-label="Send">
        <svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
      </button>
    </div>

    <div class="meta">
      <button type="button" class="tune" :aria-expanded="showTuning" @click="showTuning = !showTuning">
        Relevance threshold: <strong>{{ strictness }}</strong>
      </button>
      <span class="hint">Press Enter to send, Shift+Enter for a new line</span>
    </div>

    <Transition name="drop">
      <div v-if="showTuning" class="tuning">
        <label for="dist">Maximum cosine distance <code>{{ maxDistance.toFixed(2) }}</code></label>
        <input id="dist" v-model.number="maxDistance" type="range" min="0.2" max="1" step="0.05" />
        <p>A lower value returns fewer, more relevant passages. A higher value includes more context but also more noise.</p>
      </div>
    </Transition>
  </form>
</template>

<style scoped>
.composer { padding: 6px 0 18px; }
.field {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 8px 8px 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field:focus-within {
  border-color: var(--accent);
  box-shadow: var(--shadow), 0 0 0 4px color-mix(in srgb, var(--accent) 15%, transparent);
}
textarea {
  flex: 1;
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  padding: 8px 0;
  max-height: 180px;
  line-height: 1.5;
}
textarea::placeholder { color: var(--ink-faint); }
.send {
  width: 40px; height: 40px; flex: none;
  display: grid; place-items: center;
  border: none;
  border-radius: 14px;
  background: var(--accent);
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.2s;
}
.send svg { width: 20px; height: 20px; fill: none; stroke: var(--accent-ink); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.send:not(:disabled):hover { transform: translateX(2px); }
.send:disabled { opacity: 0.35; cursor: default; }

.meta { display: flex; justify-content: space-between; align-items: center; padding: 8px 6px 0; font-size: 0.78rem; color: var(--ink-faint); }
.tune { background: none; border: none; padding: 0; cursor: pointer; color: var(--ink-faint); font-size: inherit; }
.tune strong { color: var(--accent); font-weight: 600; }
.tune:hover { color: var(--ink); }

.tuning {
  margin-top: 10px;
  padding: 12px 14px;
  background: var(--surface-2);
  border: 1px dashed var(--line);
  border-radius: 14px;
  font-size: 0.84rem;
}
.tuning label { display: flex; justify-content: space-between; color: var(--ink-soft); }
.tuning code { font-family: var(--mono); color: var(--ink); }
.tuning input { width: 100%; accent-color: var(--accent); margin: 8px 0 4px; }
.tuning p { margin: 0; color: var(--ink-faint); }

.drop-enter-active, .drop-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }

@media (max-width: 560px) { .hint { display: none; } }
</style>
