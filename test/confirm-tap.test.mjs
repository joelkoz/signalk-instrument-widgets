import { test } from 'node:test'
import assert from 'node:assert'
import {
  createConfirmTap,
  CONFIRM_WINDOW_MS,
  MIN_GAP_MS
} from '../src/web/confirm-tap.mjs'

test('the first tap arms, a second tap inside the window confirms', () => {
  const c = createConfirmTap()
  assert.strictEqual(c.tap(0), 'arm')
  assert.ok(c.isArmed(1000))
  assert.strictEqual(c.tap(1000), 'confirm')
  assert.ok(!c.isArmed(1000))
})

test('a second tap after the window arms again instead of confirming', () => {
  const c = createConfirmTap()
  c.tap(0)
  assert.ok(!c.isArmed(CONFIRM_WINDOW_MS + 1))
  assert.strictEqual(c.tap(CONFIRM_WINDOW_MS + 1), 'arm')
  assert.strictEqual(c.tap(CONFIRM_WINDOW_MS + 600), 'confirm')
})

test('a bounce right after arming is ignored and keeps it armed', () => {
  const c = createConfirmTap()
  c.tap(0)
  assert.strictEqual(c.tap(MIN_GAP_MS - 1), 'ignore')
  assert.ok(c.isArmed(MIN_GAP_MS))
  assert.strictEqual(c.tap(MIN_GAP_MS), 'confirm')
})

test('after a confirm, the next tap starts over', () => {
  const c = createConfirmTap()
  c.tap(0)
  c.tap(1000)
  assert.strictEqual(c.tap(1500), 'arm')
})

test('the window is inclusive at its edge', () => {
  const c = createConfirmTap()
  c.tap(0)
  assert.ok(c.isArmed(CONFIRM_WINDOW_MS))
  assert.strictEqual(c.tap(CONFIRM_WINDOW_MS), 'confirm')
})

test('a time earlier than the arming tap re-arms instead of freezing', () => {
  const c = createConfirmTap()
  c.tap(10_000)
  // The clock went backwards: this must not be read as a bounce forever.
  assert.ok(!c.isArmed(5_000))
  assert.strictEqual(c.tap(5_000), 'arm')
  assert.strictEqual(c.tap(5_500), 'confirm')
})
