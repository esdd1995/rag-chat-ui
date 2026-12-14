<template>
  <div class="typing" role="status" aria-label="Searching your documents">
    <span /><span /><span />
    <em>reading your documents</em>
  </div>
</template>

<style scoped>
.typing {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 12px 16px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  border-bottom-left-radius: 6px;
  box-shadow: var(--shadow);
}
span {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: var(--accent);
  animation: hop 1.2s infinite ease-in-out;
}
span:nth-child(2) { animation-delay: 0.15s; }
span:nth-child(3) { animation-delay: 0.3s; }
em {
  margin-left: 8px;
  font-style: normal;
  font-size: 0.82rem;
  color: var(--ink-faint);
  background: linear-gradient(90deg, var(--ink-faint) 30%, var(--ink) 50%, var(--ink-faint) 70%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmer 2s linear infinite;
}
@keyframes hop {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
  30% { transform: translateY(-5px); opacity: 1; }
}
@keyframes shimmer { to { background-position: -200% 0; } }
</style>
