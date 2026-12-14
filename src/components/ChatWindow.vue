<script setup>
import { nextTick, ref } from 'vue'
import { ask } from '../api/client.js'
import AnswerMessage from './AnswerMessage.vue'
import ChatComposer from './ChatComposer.vue'
import TypingIndicator from './TypingIndicator.vue'

const props = defineProps({ model: { type: String, default: '' } })

const SUGGESTIONS = [
  'How many vacation days do I get?',
  "Do I need a doctor's note when I'm sick?",
  'Can I work from another country?',
  'What is the hotel limit in London?',
]

const messages = ref([])          // { id, role: 'user' | 'assistant' | 'error', ... }
const loading = ref(false)
const maxDistance = ref(0.6)
const scroller = ref(null)
let nextId = 0

async function scrollDown() {
  await nextTick()
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
}

async function send(question) {
  if (loading.value) return
  messages.value.push({ id: nextId++, role: 'user', text: question })
  loading.value = true
  scrollDown()
  try {
    const result = await ask(question, { model: props.model, maxDistance: maxDistance.value })
    messages.value.push({ id: nextId++, role: 'assistant', result })
  } catch (error) {
    messages.value.push({ id: nextId++, role: 'error', text: error.message })
  } finally {
    loading.value = false
    scrollDown()
  }
}
</script>

<template>
  <section class="chat">
    <div ref="scroller" class="scroller">
      <Transition name="fade">
        <div v-if="!messages.length" class="empty">
          <p class="kicker">Retrieval-augmented generation · runs locally</p>
          <h2>Get answers from your company documents.</h2>
          <p class="lede">
            Answers are generated only from the indexed documents and include numbered citations.
            Hover over a citation such as <span class="fake-cite">1</span> to view the source passage.
          </p>
          <div class="chips">
            <button v-for="s in SUGGESTIONS" :key="s" @click="send(s)">{{ s }}</button>
          </div>
        </div>
      </Transition>

      <TransitionGroup name="msg" tag="ol" class="messages">
        <li v-for="m in messages" :key="m.id" :class="['row', m.role]">
          <p v-if="m.role === 'user'" class="bubble user">{{ m.text }}</p>
          <AnswerMessage v-else-if="m.role === 'assistant'" :result="m.result" />
          <p v-else class="bubble error">{{ m.text }}</p>
        </li>
        <li v-if="loading" key="typing" class="row assistant">
          <TypingIndicator />
        </li>
      </TransitionGroup>
    </div>

    <ChatComposer v-model:max-distance="maxDistance" :busy="loading" @send="send" />
  </section>
</template>

<style scoped>
.chat { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.scroller {
  flex: 1;
  overflow-y: auto;
  padding: 8px 4px 24px;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
  mask-image: linear-gradient(to bottom, transparent, #000 14px, #000 calc(100% - 14px), transparent);
}

.empty { padding: 9vh 4px 0; max-width: 640px; }
.kicker {
  margin: 0 0 10px;
  font-family: var(--mono);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent);
}
.empty h2 {
  margin: 0 0 12px;
  font-family: var(--serif);
  font-size: clamp(1.7rem, 4vw, 2.3rem);
  line-height: 1.15;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.lede { color: var(--ink-soft); margin: 0 0 22px; }
.fake-cite {
  display: inline-grid; place-items: center;
  min-width: 1.35em; height: 1.35em; padding: 0 4px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent);
  font: 600 0.75em var(--mono);
  vertical-align: 0.15em;
}
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chips button {
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 999px;
  padding: 8px 14px;
  font-size: 0.88rem;
  color: var(--ink-soft);
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, transform 0.2s;
}
.chips button:hover { border-color: var(--accent); color: var(--ink); transform: translateY(-1px); }

.messages { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
.row { display: flex; }
.row.user { justify-content: flex-end; }
.bubble { margin: 0; padding: 11px 16px; border-radius: var(--radius); max-width: 78%; white-space: pre-wrap; }
.bubble.user {
  background: var(--user-bubble);
  color: var(--user-ink);
  border-bottom-right-radius: 6px;
  box-shadow: var(--shadow);
}
.bubble.error {
  background: color-mix(in srgb, var(--danger) 12%, var(--surface));
  border: 1px solid color-mix(in srgb, var(--danger) 35%, transparent);
  color: var(--danger);
  border-bottom-left-radius: 6px;
}

.msg-enter-active { transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
.msg-enter-from { opacity: 0; transform: translateY(10px) scale(0.98); }
.msg-leave-active { transition: opacity 0.15s ease; position: absolute; }
.msg-leave-to { opacity: 0; }
.fade-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.fade-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
