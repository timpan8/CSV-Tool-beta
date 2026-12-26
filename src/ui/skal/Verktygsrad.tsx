import { KANAL, STABIL_URL, VERSION } from '../../version.js'
import { IkonExportera, IkonKugghjul } from '../ikoner.jsx'
import { sattSprak, sprak, t } from '../sprak.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * Raden överst: namn, sök, *Verktyg*, exportera, språk, inställningar.
 *
 * Ett ord för allt som verkar på filen man står i. Förut var det två menyer
 * som delade samma saker på ett sätt ingen kunde gissa — *Städa* och *Ordna*
 * — och innan dess ett redigeringsfält med nio knappar. Nu öppnar *Verktyg*
 * en panel där allt står med en rad om vad det gör. Kolumnens egna verktyg
 * nås också därifrån och från kolumnrubriken; flerfilsjobben från fillistan.
 */
export function Verktygsrad({
  frame,
  tabellverktyg,
  setTabellverktyg,
  setExportOppen,
  setInstallningarOppna,
  setSokOppen,
  oppnaHub,
  egenVy,
}: Pick<
  SkalLage,
  'frame' | 'tabellverktyg' | 'setTabellverktyg' | 'setExportOppen' | 'setInstallningarOppna' | 'setSokOppen'
> &
  Pick<Handlingar, 'oppnaHub'> & { egenVy: boolean }) {
  const kanJobba = !!frame && !egenVy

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
            <button
              class={`knapp${tabellverktyg === 'verktyg' ? ' knapp--vald' : ''}`}
              aria-pressed={tabellverktyg === 'verktyg'}
              title={t('Alla verktyg på ett ställe: städa, sortera, filtrera, dubbletter, kolumnens verktyg.')}
              onClick={() => (tabellverktyg === 'verktyg' ? setTabellverktyg(null) : oppnaHub())}
            >
              {t('Verktyg')}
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
