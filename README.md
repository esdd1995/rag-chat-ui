<p align="center">
  <img src="docs/banner.svg" alt="rag-chat-ui: a question, a pause, an answer with a citation" width="100%">
</p>

# rag-chat-ui

**Knowledge Assistant**, the chat front end for **[local-rag-engine](https://github.com/esdd1995/local-rag-engine)**.
Ask questions about your own documents and get answers you can actually check. Every
`[1]` in an answer is a citation you can hover to read the exact passage the model was given.

The screenshots and GIF use the engine's demo data: an HR handbook for Tallowmere
Systems, a company I made up so the repo could ship with realistic documents.

<p align="center">
  <img src="docs/demo.gif" alt="Asking a question, the typing indicator, then an answer whose citation opens the source passage" width="720">
</p>

## Why

A RAG answer is only as trustworthy as your ability to verify it. Most chat UIs show
the answer and maybe a list of file names underneath, and you're left to go hunting.
I wanted the evidence to be one hover away, and I wanted the UI to be honest when the
documents simply don't cover a question, instead of dressing up a guess.

It's also my excuse to write a small Vue app with no component library: every pixel
here is plain CSS I wrote and can explain.

## What you get

- **Citations you can hover.** `[1]` becomes a small badge. Hover or Tab to it and a
  popover shows the file, the section or page, the cosine distance, and the passage
  text (the retrieved chunk plus its neighbours). The matching source card lights up
  at the same time.
- **Source cards** under every answer, with a relevance bar and a click-to-expand excerpt.
- **An honest "nothing found".** If no passage passes the distance cutoff, the model
  isn't asked, and the UI says so and shows what came closest.
- **A relevance threshold you can feel.** Click "Relevance threshold: Balanced" to tune
  the cutoff live and watch passages drop below it. Asking *"Is Good Friday a holiday in
  the Netherlands?"* is a nice one to try: it misses at the default and lands once you
  loosen it a notch.
- **Dark mode** that follows your system and remembers your choice, with no white flash
  on load.

<p align="center">
  <img src="docs/screenshot-light.png" alt="Light theme" width="49%">
  <img src="docs/screenshot-dark.png" alt="Dark theme" width="49%">
</p>

## Run it

You need Node.js 20.19+ or 22.12+, and the engine's API running
(`rag-engine serve` in the other repo).

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # vitest
npm run build        # static files in dist/
```

The dev server proxies `/api` to `http://localhost:8000`, so the browser sees a single
origin and the backend needs no CORS setup. If your API lives elsewhere:

```bash
RAG_API_URL=http://192.168.1.20:8000 npm run dev
```

```mermaid
sequenceDiagram
    participant B as Browser (Vue)
    participant V as Vite dev server
    participant A as local-rag-engine API
    participant O as Ollama
    B->>V: POST /api/ask {question}
    V->>A: proxied
    A->>A: embed, search, cutoff, expand
    alt something relevant
        A->>O: grounded prompt
        O-->>A: answer with [n]
    end
    A-->>B: answer, sources (+ passage text), skipped
    B->>B: split [n] into citation badges
```

## Inside

```
src/
  App.vue                     header, API status, model picker, theme toggle
  api/client.js               fetch wrapper with readable errors
  lib/citations.js            "[1, 2]" -> citation parts (unit tested)
  composables/useTheme.js     light/dark, saved in localStorage
  components/
    ChatWindow.vue            message list, empty state, scroll behaviour
    ChatComposer.vue          auto-growing input, Enter to send, threshold slider
    AnswerMessage.vue         answer bubble, source cards, filtered-out list
    CitationMark.vue          the [n] badge and its popover
    SourceCard.vue            one source: file, section, relevance, excerpt
    TypingIndicator.vue       the three dots
  styles/theme.css            the two palettes as CSS variables
```

A couple of details I'm happy with: the citation popover is teleported to `<body>`
and positioned from the badge's bounding box, so the scrolling chat never clips it, and
it flips below the badge when there's no room above. And the theme is applied by a
three-line script in `index.html` before Vue loads, which is what kills the flash.

## Honest limitations

- The answer arrives all at once. The engine streams from Ollama internally, but the
  API doesn't stream to the browser yet. That's the next thing I want to build.
- No conversation memory. Each question is answered on its own, even though it looks
  like a chat.
- The "relevance" bar is just `1 - cosine distance`. It's useful for comparing sources
  within one answer, not as an absolute score.
- The demo GIF was recorded against a stubbed model so it's reproducible. The retrieval,
  sources and citations in it are real; the wording of real answers depends on which
  Ollama model you run.
- Long file names are shortened on the source cards. Hover a card to see the full name.

---

<sub>Plain Vue 3, plain CSS, about a dozen files. Feedback very welcome.</sub>
