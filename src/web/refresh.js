// Refresh widget: reloads the whole chartplotter page (host capability
// `ui.reload`), for touch-only and kiosk displays that have no refresh key.
// A first tap arms it and a second tap confirms (confirm-tap.mjs), because a
// reload throws away whatever the user was doing on the chart. Press and hold
// opens the host's dialog to remove it (shared runtime); there is nothing to
// configure.

import { connectExtension } from 'signalk-plotterext-bus/extension'
import { installLongPress } from './common.js'
import { createConfirmTap, CONFIRM_WINDOW_MS } from './confirm-tap.mjs'

const ICON = `<svg class="refresh-icon" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M17.65 6.35A7.95 7.95 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
</svg>`

const MESSAGES = {
  idle: 'Refresh',
  armed: 'Tap again to reload',
  reloading: 'Reloading…',
  failed: 'Could not reload',
  unsupported: 'Not supported by this plotter'
}

function render(state) {
  document.getElementById('root').innerHTML = `
  <div class="refresh ${state}">
    ${ICON}
    <div class="refresh-label">${MESSAGES[state]}</div>
  </div>`
}

async function main() {
  const client = await connectExtension()
  const longPressFired = installLongPress(client)
  if (!client.hasCapability('ui.reload')) {
    render('unsupported')
    return
  }
  const confirm = createConfirmTap()
  let resetTimer = null
  let reloading = false
  const showFor = (state, ms) => {
    render(state)
    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => render('idle'), ms)
  }
  render('idle')

  window.addEventListener('pointerup', async () => {
    if (longPressFired() || reloading) return
    const result = confirm.tap(performance.now())
    if (result === 'ignore') return
    if (result === 'arm') {
      showFor('armed', CONFIRM_WINDOW_MS)
      return
    }
    clearTimeout(resetTimer)
    reloading = true
    render('reloading')
    try {
      await client.reload({ hard: true })
    } catch (err) {
      // The reason is protocol detail; the boater only needs to know it failed.
      console.warn('reload refused', err)
      reloading = false
      showFor('failed', CONFIRM_WINDOW_MS)
    }
  })
}

main().catch((err) => {
  document.getElementById('root').textContent = 'Host connection failed'
  console.error(err)
})
