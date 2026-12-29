const ENDPOINT = 'https://api.web3forms.com/submit'
const TIMEOUT_MS = 15_000

/** Emails the chosen date through Web3Forms. Throws unless it was accepted. */
export async function sendAnswer(when: string) {
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
  if (!accessKey) throw new Error('VITE_WEB3FORMS_ACCESS_KEY is missing in .env')

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey,
      subject: 'Tak! Idziemy na kawę ♥',
      from_name: 'Pójdziemy na kawę?',
      message: `Termin: ${when}`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success) {
    throw new Error(`Web3Forms: ${result?.message ?? `HTTP ${response.status}`}`)
  }
}
