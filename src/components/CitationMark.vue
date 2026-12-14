<script setup>
// A [n] marker inside the answer. Hover or focus shows the passage in a
// popover that is teleported to <body>, so the scrolling chat can't clip it.
import { nextTick, ref } from 'vue'
import { displayName, fileType, location } from '../lib/citations.js'

const props = defineProps({
  number: { type: Number, required: true },
  source: { type: Object, required: true },
})
const emit = defineEmits(['enter', 'leave'])

const mark = ref(null)
const pop = ref(null)
const open = ref(false)
const pos = ref({ top: 0, left: 0, below: false })
let hideTimer

async function show() {
  clearTimeout(hideTimer)
  open.value = true
  emit('enter')
  await nextTick()
  place()
}

function hide() {
  // A short grace period lets the mouse travel from the marker into the popover.
  hideTimer = setTimeout(() => {
    open.value = false
    emit('leave')
  }, 120)
}

function place() {
  const r = mark.value.getBoundingClientRect()
  const p = pop.value?.getBoundingClientRect() ?? { width: 340, height: 200 }
  const margin = 12
  const below = r.top - p.height - margin < 0           // no room above: flip
  const left = Math.min(Math.max(r.left + r.width / 2 - p.width / 2, margin), innerWidth - p.width - margin)
  const top = below ? r.bottom + 8 : r.top - p.height - 8
  pos.value = { top, left, below }
}
</script>

<template>
  <button
    ref="mark"
    type="button"
    class="cite"
    :aria-label="`Source ${number}: ${location(source)}`"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
  >{{ number }}</button>

  <Teleport to="body">
    <Transition name="pop">
      <aside
        v-if="open"
        ref="pop"
        class="citation-pop"
        :class="{ below: pos.below }"
        :style="{ top: pos.top + 'px', left: pos.left + 'px' }"
        @mouseenter="show"
        @mouseleave="hide"
      >
        <header>
          <span class="n">{{ number }}</span>
          <div>
            <strong :title="source.source">{{ displayName(source.source) }}</strong>
            <small>{{ fileType(source.source).toUpperCase() }}<template v-if="source.section"> · {{ source.section }}</template></small>
          </div>
          <span class="score" title="cosine distance: lower is closer">d {{ source.distance.toFixed(2) }}</span>
        </header>
        <p>{{ source.text }}</p>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cite {
  display: inline-grid;
  place-items: center;
  min-width: 1.35em;
  height: 1.35em;
  padding: 0 4px;
  margin: 0 1px;
  border: none;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent);
  font: 600 0.72em var(--mono);
  vertical-align: 0.18em;
  cursor: help;
  transition: background 0.15s, color 0.15s, transform 0.15s;
}
.cite:hover, .cite:focus-visible { background: var(--accent); color: var(--accent-ink); transform: translateY(-1px); }
</style>

<!-- Not scoped: the popover lives under <body>. -->
<style>
.citation-pop {
  position: fixed;
  z-index: 50;
  width: min(360px, calc(100vw - 24px));
  max-height: 260px;
  overflow-y: auto;
  padding: 12px 14px 14px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 18px 50px -12px rgb(0 0 0 / 0.35);
  font-size: 0.86rem;
  line-height: 1.5;
}
.citation-pop header { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 8px; }
.citation-pop header div { flex: 1; min-width: 0; }
.citation-pop strong { display: block; overflow-wrap: anywhere; }
.citation-pop small { color: var(--ink-faint); }
.citation-pop .n {
  flex: none;
  display: grid; place-items: center;
  width: 22px; height: 22px;
  border-radius: 7px;
  background: var(--accent);
  color: var(--accent-ink);
  font: 600 0.75rem var(--mono);
}
.citation-pop .score { font: 600 0.75rem var(--mono); color: var(--highlight); }
.citation-pop p {
  margin: 0;
  padding-left: 10px;
  border-left: 2px solid var(--highlight);
  white-space: pre-wrap;
  color: var(--ink-soft);
}
.pop-enter-active, .pop-leave-active { transition: opacity 0.16s ease, transform 0.16s ease; }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: translateY(4px); }
.citation-pop.below.pop-enter-from, .citation-pop.below.pop-leave-to { transform: translateY(-4px); }
</style>
