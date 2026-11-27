/**
 * What approving one physical-count line does to the batch.
 *
 * A count is a snapshot: `systemKg` is what the app held for the batch at the
 * moment the count was saved, `countedKg` is what was on the shelf. Their
 * difference — the VARIANCE — is the only thing the count actually knows.
 * Everything that happened to the batch afterwards (dispatches, repacks,
 * transfers, another count's adjustment) is already in `currentKg`, so
 * approval applies the variance to current stock and nothing else.
 *
 * The rule it replaces reset the batch to `counted − dispatched since the count
 * date`. It never saw repacks or transfers, and missed dispatches it couldn't
 * attribute, so every count approved a few days late put that movement back:
 * approving the 2026-11-23 count on 11-25 restored 132 kg that had already
 * left, which the 11-25 count then found missing, line for line.
 */
export function approvalTarget(countedKg: number, systemKg: number, currentKg: number) {
  const variance = countedKg - systemKg
  const targetKg = Math.max(0, currentKg + variance)
  return { variance, targetKg, delta: targetKg - currentKg, movedSinceKg: currentKg - systemKg }
}
