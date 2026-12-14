// Thin wrapper around local-rag-engine's HTTP API.

async function request(path, options) {
  const response = await fetch(path, options)
  // When the API is down, the Vite proxy answers with an empty 500: not JSON.
  const data = await response.json().catch(() => {
    throw new Error('Unable to reach the API. Make sure `rag-engine serve` is running.')
  })
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : response.statusText)
  }
  return data
}

export const getHealth = () => request('/api/health')
export const getModels = () => request('/api/models')

export function ask(question, { model = '', maxDistance } = {}) {
  return request('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, model, max_distance: maxDistance }),
  })
}
