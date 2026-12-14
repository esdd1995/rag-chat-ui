<script setup>
import { ref } from 'vue'
import { matchScore } from '../lib/citations.js'

defineProps({
  source: { type: Object, required: true },
  active: Boolean,
})
const expanded = ref(false)

const icon = (name) => (name.split('.').pop() || '').toLowerCase()
</script>

<template>
  <div class="card" :class="{ active, expanded }">
    <button class="head" :aria-expanded="expanded" @click="expanded = !expanded">
      <span class="n">{{ source.number }}</span>
      <span class="name">
        <span class="file" :data-type="icon(source.source)">{{ source.source }}</span>
        <small>{{ source.section || 'whole file' }}</small>
      </span>
    </button>
    <div class="meter" :title="`cosine distance ${source.distance}`">
      <span :style="{ width: matchScore(source.distance) + '%' }" />
    </div>
    <Transition name="open">
      <p v-if="expanded" class="excerpt">{{ source.text }}</p>
    </Transition>
  </div>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 10px 12px 10px;
  opacity: 0;
  animation: rise 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: calc(var(--i, 0) * 70ms + 120ms);
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
}
.card:hover { border-color: color-mix(in srgb, var(--accent) 45%, var(--line)); }
.card.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent);
  transform: translateY(-2px);
}
.card.expanded { grid-column: 1 / -1; }
.head { display: flex; gap: 10px; align-items: center; width: 100%; padding: 0; border: none; background: none; text-align: left; cursor: pointer; }
.n {
  flex: none;
  display: grid; place-items: center;
  width: 22px; height: 22px;
  border-radius: 7px;
  background: var(--accent-soft);
  color: var(--accent);
  font: 600 0.75rem var(--mono);
}
.name { display: flex; flex-direction: column; min-width: 0; }
.file { font-size: 0.86rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.file::before {
  content: attr(data-type);
  margin-right: 6px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  font: 500 0.62rem var(--mono);
  text-transform: uppercase;
  color: var(--ink-faint);
  vertical-align: 1px;
}
small { font-size: 0.76rem; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.meter { height: 3px; margin-top: 9px; border-radius: 3px; background: var(--surface-2); overflow: hidden; }
.meter span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), var(--highlight));
  transform-origin: left;
  animation: fill 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(var(--i, 0) * 70ms + 250ms);
}
.excerpt {
  margin: 10px 0 2px;
  padding-left: 10px;
  border-left: 2px solid var(--highlight);
  font-size: 0.84rem;
  color: var(--ink-soft);
  white-space: pre-wrap;
}
@keyframes rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes fill { from { transform: scaleX(0); } }
.open-enter-active, .open-leave-active { transition: opacity 0.2s ease; }
.open-enter-from, .open-leave-to { opacity: 0; }
</style>
