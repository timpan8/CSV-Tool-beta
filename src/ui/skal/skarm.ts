import { signal } from '@preact/signals'

/**
 * Hur brett fönstret är, som en signal.
 *
 * Under `SMAL_BREDD` får rutnätet hela bredden och de två panelerna blir
 * lådor som skjuts in över det (se `Innehall` och slutet av `base.css`).
 * Talet står här **och** i stilmallens `@media` — en variabel går inte att
 * använda i en mediefråga — så ändras det ena måste det andra följa med.
 *
 * Signalen finns för att skalet behöver veta det stilmallen vet: om
 * kolumnpanelen är en låda ska statusraden visa knappen som öppnar den, och
 * en låda som ingen öppnat ska inte ritas alls. Att läsa det ur CSS vore
 * att gissa; `matchMedia` svarar på samma fråga som stilmallen ställer.
 */
export const SMAL_BREDD = 1100

/** Under den här bredden rullar verktygsraderna i sidled i stället för att klippas. */
export const TRANG_BREDD = 720

const fraga =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(`(width < ${SMAL_BREDD}px)`)
    : null

/** Sant när fönstret är smalare än `SMAL_BREDD`. */
export const smalSkarm = signal(fraga?.matches ?? false)

fraga?.addEventListener('change', (e) => {
  smalSkarm.value = e.matches
})
