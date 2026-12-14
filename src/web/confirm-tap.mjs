// Two-tap confirmation for the Refresh widget. The first tap arms it, and only
// a second tap inside the window confirms, so a stray touch on a moving boat
// cannot throw away what the user was doing on the chart. A second touch that
// lands almost at once is a bounce, not a deliberate tap, and is ignored.
//
// Pure (time is passed in) so it can be unit tested without timers. Pass a
// monotonic clock (performance.now()), not Date.now(): a helm Pi with no RTC
// can step its wall clock backwards when NTP or GPS time arrives.

export const CONFIRM_WINDOW_MS = 3000
export const MIN_GAP_MS = 300

export function createConfirmTap({
  windowMs = CONFIRM_WINDOW_MS,
  minGapMs = MIN_GAP_MS
} = {}) {
  let armedAt = null
  // A negative elapsed time (a clock that went backwards) counts as not armed,
  // so the widget re-arms instead of ignoring every tap.
  const isArmed = (now) => {
    if (armedAt === null) return false
    const elapsed = now - armedAt
    return elapsed >= 0 && elapsed <= windowMs
  }
  return {
    isArmed,
    /** Returns 'arm', 'confirm' or 'ignore' for a tap at time `now`. */
    tap(now) {
      if (!isArmed(now)) {
        armedAt = now
        return 'arm'
      }
      if (now - armedAt < minGapMs) return 'ignore'
      armedAt = null
      return 'confirm'
    }
  }
}
