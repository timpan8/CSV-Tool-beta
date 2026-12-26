import { KANAL, STABIL_URL, VERSION } from '../../version.js'
import { IkonExportera, IkonKugghjul } from '../ikoner.jsx'
import { sattSprak, sprak, t } from '../sprak.js'
import type { SkalLage } from './lage.js'

/**
 * Raden överst: namn, sök, exportera, språk, inställningar.
 *
 * Verktygen står inte här. De ligger som kort i remsan ovanför tabellen
 * (`Verktygsremsa`), synliga med sitt läge, och flerfilsjobben som kort när
 * två filer är ikryssade (`Jobbval`). Raden överst är det som gäller hela
 * appen.
 */
export function Verktygsrad({
  frame,
  setExportOppen,
  setInstallningarOppna,
  setSokOppen,
  egenVy,
}: Pick<SkalLage, 'frame' | 'setExportOppen' | 'setInstallningarOppna' | 'setSokOppen'> & { egenVy: boolean }) {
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
