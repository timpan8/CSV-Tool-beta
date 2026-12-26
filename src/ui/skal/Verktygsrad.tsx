import { KANAL, STABIL_URL, VERSION } from '../../version.js'
import { IkonExportera, IkonKugghjul, IkonProfiler } from '../ikoner.jsx'
import { sattSprak, sprak, t } from '../sprak.js'
import { FilValjare } from './Flikrad.jsx'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * Raden överst, som i dagens beta: namn, öppna, profiler, sök, exportera,
 * språk, inställningar. Filens ärenden. Verktygen för innehållet ligger i
 * verktygsfältet under flikraden (`Redigeringsrad`), och flerfilsjobben som
 * kort när två flikar är ikryssade (`Jobbval`).
 */
export function Verktygsrad({
  frame,
  setExportOppen,
  setProfilerOppna,
  setInstallningarOppna,
  setSokOppen,
  oppnaFiler,
  egenVy,
}: Pick<
  SkalLage,
  'frame' | 'setExportOppen' | 'setProfilerOppna' | 'setInstallningarOppna' | 'setSokOppen'
> &
  Pick<Handlingar, 'oppnaFiler'> & { egenVy: boolean }) {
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

      <FilValjare onFiler={oppnaFiler} />
      <button
        class="knapp knapp--ikon"
        disabled={!kanJobba}
        title={t('Spara den här filens arbetsgång och kör om den på nästa fil.')}
        onClick={() => setProfilerOppna(true)}
      >
        <IkonProfiler />
        {t('Profiler…')}
      </button>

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
