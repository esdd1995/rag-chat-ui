<script setup>
import { computed, ref } from 'vue'
import { splitCitations } from '../lib/citations.js'
import CitationMark from './CitationMark.vue'
import SourceCard from './SourceCard.vue'

const props = defineProps({ result: { type: Object, required: true } })

const parts = computed(() => splitCitations(props.result.answer, props.result.sources))
const showSkipped = ref(false)
// Which source card to pulse when its citation is hovered.
const active = ref(null)
</script>

<template>
  <article class="answer">
    <div v-if="result.answer" class="bubble">
      <p class="text">
        <template v-for="(part, i) in parts" :key="i">
          <CitationMark
            v-if="part.cite"
            :number="part.cite"
            :source="part.source"
            @enter="active = part.cite"
            @leave="active = null"
          />
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
      <footer>answered by <code>{{ result.model }}</code></footer>
    </div>

    <div v-else class="bubble nothing">
      <p class="text">Nothing in your documents comes close enough to this question, so I didn't ask the model. Better silence than a confident guess.</p>
      <footer v-if="result.skipped.length">
        closest was <code>{{ result.skipped[0].source }}</code> at distance {{ result.skipped[0].distance }}
      </footer>
    </div>

    <div v-if="result.sources.length" class="sources">
      <SourceCard
        v-for="(s, i) in result.sources"
        :key="s.number"
        :source="s"
        :active="active === s.number"
        :style="{ '--i': i }"
      />
    </div>

    <div v-if="result.skipped.length" class="skipped">
      <button class="toggle" :aria-expanded="showSkipped" @click="showSkipped = !showSkipped">
        {{ showSkipped ? 'Hide' : 'Show' }} {{ result.skipped.length }} passage{{ result.skipped.length > 1 ? 's' : '' }}
        filtered out as too far
      </button>
      <Transition name="drop">
        <ul v-if="showSkipped">
          <li v-for="(s, i) in result.skipped" :key="i">
            {{ s.source }}<span v-if="s.section"> · {{ s.section }}</span>
            <code>{{ s.distance }}</code>
          </li>
        </ul>
      </Transition>
    </div>
  </article>
</template>

<style scoped>
.answer { max-width: 88%; display: flex; flex-direction: column; gap: 10px; }
.bubble {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  border-bottom-left-radius: 6px;
  padding: 14px 18px 10px;
  box-shadow: var(--shadow);
}
.bubble.nothing { background: var(--surface-2); border-style: dashed; }
.text { margin: 0; white-space: pre-wrap; }
footer { margin-top: 8px; font-size: 0.75rem; color: var(--ink-faint); }
footer code { font-family: var(--mono); }

.sources { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }

.skipped { font-size: 0.8rem; color: var(--ink-faint); }
.toggle { background: none; border: none; padding: 0; color: inherit; cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }
.toggle:hover { color: var(--ink-soft); }
.skipped ul { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.skipped code { font-family: var(--mono); margin-left: 8px; opacity: 0.8; }
.drop-enter-active, .drop-leave-active { transition: opacity 0.2s ease; }
.drop-enter-from, .drop-leave-to { opacity: 0; }
</style>
