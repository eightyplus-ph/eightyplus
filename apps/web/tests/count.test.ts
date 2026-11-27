import { expect, test } from 'bun:test'
import { approvalTarget } from '../src/lib/count'

// Real figures from the 2026-11-23 count (approved 11-25) and the 11-25 count.

test('a repack after the count is not put back (10142026-01-T05)', () => {
  // counted 5070 = system 5070; 30 kg repacked out before approval → current 5040
  const r = approvalTarget(5070, 5070, 5040)
  expect(r.delta).toBe(0)
  expect(r.targetKg).toBe(5040)
})

test('repack + dispatch after the count are both kept (PC260701-033-T07)', () => {
  // the old rule wrote +71 here; the 11-25 count then found exactly −71
  const r = approvalTarget(420, 420, 349)
  expect(r.delta).toBe(0)
  expect(r.movedSinceKg).toBe(-71)
})

test('a real variance is still applied on top of later movement', () => {
  // counted 5040 vs system 5070 on 11-25; nothing moved since → lands on 5040
  expect(approvalTarget(5040, 5070, 5070).targetKg).toBe(5040)
  // T07 on 11-25: counted 349 vs 420, then 49 kg repacked on 11-27 (current 371)
  // → the shelf really holds 300; the old rule would have said 349
  expect(approvalTarget(349, 420, 371).targetKg).toBe(300)
})

test('the 11-25 count, approved now, removes exactly the 132 kg phantom', () => {
  const lines: [number, number, number][] = [
    [28, 20, 20], [0, 1, 1], [5040, 5070, 5070], [349, 420, 371], [210, 240, 240], [0, 8, 8],
  ]
  const total = lines.reduce((s, [c, sys, cur]) => s + approvalTarget(c, sys, cur).delta, 0)
  expect(total).toBe(-132)
})

test('never drives a batch negative', () => {
  const r = approvalTarget(0, 50, 20)
  expect(r.targetKg).toBe(0)
  expect(r.delta).toBe(-20)
})
