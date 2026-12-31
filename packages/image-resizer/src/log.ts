type Severity = 'INFO' | 'WARNING' | 'ERROR'

// Cloud Logging reads `severity` and `message` from JSON lines on stdout
export const log = (
  severity: Severity,
  message: string,
  fields: Record<string, unknown> = {}
): void => {
  console.log(JSON.stringify({ severity, message, ...fields }))
}

export const errorText = (err: unknown): string =>
  err instanceof Error ? (err.stack ?? err.message) : String(err)

// Best effort: a Slack failure must not fail the resize
export const notifySlack = async (
  hook: string | undefined,
  text: string
): Promise<void> => {
  if (!hook) return
  try {
    const res = await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // plain_text keeps file names such as '<!here>.jpg' from pinging anyone
      body: JSON.stringify({
        blocks: [{ type: 'section', text: { type: 'plain_text', text } }],
      }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) throw new Error(`Slack responded ${res.status}`)
  } catch (err) {
    log('WARNING', 'Slack notification failed', { error: errorText(err) })
  }
}
