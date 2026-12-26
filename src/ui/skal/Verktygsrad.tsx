import type { Column } from '../../core/types.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import { KANAL, STABIL_URL, VERSION } from '../../version.js'
import { oppnaVy } from '../../state/vylage.js'
import { IkonExportera, IkonKugghjul } from '../ikoner.jsx'
import type { MenyPost } from '../parts.jsx'
import { sattSprak, sprak, t, tf } from '../sprak.js'
import { ordnaVerktyg } from '../verktyg.jsx'
import type { Handlingar } from './handlingar.js'
import type { SkalLage, Tabellverktyg } from './lage.js'

/**
 * Raden överst: namn, verktygen som ord, sök, exportera, språk, inställningar.
 *
 * Verktygen är ord, inte knappar eller kort. De står i den rad som ändå
 * finns, tar en textrad i anspråk och inte mer, och går att läsa från
 * vänster till höger som en menyrad: *Städa, Sortera, Filter, Dubbletter,
 * Gruppera, Kolumn, Översikt*. Ett klick öppnar verktygets panel till höger,
 * ett klick till stänger den; panelen står aldrig kvar av sig själv. Ett
 * verktyg till är ett ord till — raden har plats för det. Sorteringen
 * finns också där den hör hemma, på pilen i kolumnrubriken.
 */
export function Verktygsrad({
  frame,
  tabellverktyg,
  verktyg,
  setExportOppen,
  setInstallningarOppna,
  setSokOppen,
  setSammanfatta,
  setMeny,
  vaxlaTabellverktyg,
  oppnaVerktyg,
  dopOmKolumn,
  vaxlaDold,
  taBortKolumn,
  aktivKolumn,
  egenVy,
}: Pick<
  SkalLage,
  | 'frame'
  | 'tabellverktyg'
  | 'verktyg'
  | 'setExportOppen'
  | 'setInstallningarOppna'
  | 'setSokOppen'
  | 'setSammanfatta'
  | 'setMeny'
> &
  Pick<Handlingar, 'vaxlaTabellverktyg' | 'oppnaVerktyg' | 'dopOmKolumn' | 'vaxlaDold' | 'taBortKolumn'> & {
    aktivKolumn: Column | null
    egenVy: boolean
  }) {
  const kanJobba = !!frame && !egenVy

  /**
   * *Kolumn ▾*: verktygen för kolumnen man står i, det som passar innehållet
   * först. Samma lista som bakom ⋮ i rubriken, nådd härifrån för den som
   * letar i raden och inte i rubriken.
   */
  const kolumnmeny = (x: number, y: number) => {
    const col = aktivKolumn
    if (!col) return
    const ordning = ordnaVerktyg(innehallsprofil(col))
    const poster: (MenyPost | 'avdelare')[] = [
      ...ordning.passande.map((p) => ({
        etikett: t(p.post.etikett),
        skal: p.skal,
        kor: () => oppnaVerktyg(p.post.namn, [col.id]),
      })),
      ...(ordning.passande.length > 0 ? (['avdelare'] as const) : []),
      ...ordning.ovriga.map((v) => ({ etikett: t(v.etikett), kor: () => oppnaVerktyg(v.namn, [col.id]) })),
      'avdelare',
      { etikett: t('Byt namn…'), genvag: 'F2', kor: () => dopOmKolumn(col.id) },
      { etikett: t(col.hidden ? 'Visa kolumnen' : 'Dölj kolumnen'), kor: () => vaxlaDold(col.id) },
      { etikett: t('Ta bort kolumnen'), fara: true, kor: () => taBortKolumn(col.id) },
    ]
    setMeny({ x, y, poster })
  }

  const ord = (namn: Tabellverktyg, etikett: string) => (
    <button
      class={`verktygsord${tabellverktyg === namn ? ' verktygsord--vald' : ''}`}
      aria-pressed={tabellverktyg === namn}
      onClick={() => vaxlaTabellverktyg(namn)}
    >
      {etikett}
    </button>
  )

  return (
    <div class="verktygsrad">
      <span class="verktygsrad__namn">
        <span class="verktygsrad__logga" aria-hidden="true">
          ▤
        </span>
        CSV-verkstan
      </span>
      {KANAL === 'beta' && (
        <a
          class="verktygsrad__kanal"
          href={STABIL_URL}
          title={t('Det här är betaversionen. Klicka för den stabila.')}
        >
          Beta <span class="verktygsrad__version">{VERSION}</span>
        </a>
      )}

      {kanJobba && (
        <nav class="verktygsmeny" aria-label={t('Verktyg')}>
          {ord('stada', t('Städa'))}
          {ord('sortera', t('Sortera'))}
          {ord('filter', t('Filter'))}
          {ord('dubbletter', t('Dubbletter'))}
          <button
            class="verktygsord"
            onClick={() => setSammanfatta({ startkolumn: aktivKolumn?.id ?? null })}
          >
            {t('Gruppera')}
          </button>
          <button
            class={`verktygsord${verktyg !== null ? ' verktygsord--vald' : ''}`}
            aria-haspopup="menu"
            disabled={!aktivKolumn}
            title={
              aktivKolumn
                ? tf('Verktyg för kolumnen {0}: datum, tal, dela, ersätt …', aktivKolumn.name)
                : t('Klicka i en kolumn först.')
            }
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
              kolumnmeny(r.left, r.bottom + 4)
            }}
          >
            {aktivKolumn ? aktivKolumn.name : t('Kolumn')} <span aria-hidden="true">▾</span>
          </button>
          <button class="verktygsord" onClick={() => oppnaVy({ typ: 'oversikt' })}>
            {t('Översikt')}
          </button>
        </nav>
      )}

      <div class="verktygsrad__mitt">
        {kanJobba && (
          <>
            <button
              class="verktygsrad__sok"
              title={t('Sök i tabellen (Ctrl+F)')}
              onClick={() => setSokOppen(true)}
            >
              <span aria-hidden="true">⌕</span>
              {t('Sök i tabellen…')}
              <kbd>Ctrl+F</kbd>
            </button>
          </>
        )}
      </div>

      <button
        class="knapp knapp--ikon"
        disabled={!kanJobba}
        title={t('Skriv ut filen som Excel eller CSV.')}
        onClick={() => setExportOppen(true)}
      >
        <IkonExportera />
        {t('Exportera')}
      </button>

      <div class="verktygsrad__horn">
        <div
          class="sprakval"
          role="radiogroup"
          aria-label={t('Språk')}
          title={t(
            'Gränssnittets text byter språk. Sortering, tal och datum följer alltid svenska regler.',
          )}
        >
          {(['sv', 'en'] as const).map((s) => (
            <button
              key={s}
              class={`sprakval__val${sprak.value === s ? ' sprakval__val--valt' : ''}`}
              role="radio"
              aria-checked={sprak.value === s}
              onClick={() => sattSprak(s)}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          class="knapp knapp--ikon knapp--rund"
          title={t('Inställningar')}
          aria-label={t('Inställningar')}
          onClick={() => setInstallningarOppna(true)}
        >
          <IkonKugghjul />
        </button>
      </div>
    </div>
  )
}
