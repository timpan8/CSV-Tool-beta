import { KANAL, STABIL_URL, VERSION } from '../../version.js'
import { harFilter, harSortering } from '../../state/store.js'
import { sessionslage } from '../../state/matchning.js'
import { oppnaVy } from '../../state/vylage.js'
import { IkonExportera, IkonKugghjul } from '../ikoner.jsx'
import type { MenyPost } from '../parts.jsx'
import { sattSprak, sprak, t } from '../sprak.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'
import { stadMeny } from './menyer.js'

/**
 * Raden överst: namn, sök, två menyer, exportera, inställningar.
 *
 * Allt som verkar på filen man står i ligger bakom två ord: *Städa* för det
 * som skriver om värden, *Ordna* för det som ändrar vad man ser och vad man
 * sammanfattar. Kolumnens egna verktyg ligger i kolumnrubriken, och
 * flerfilsjobben i fillistan. Redigeringsfältet med nio knappar på en rad
 * är borta: det var tre sorters saker som såg likadana ut.
 */
export function Verktygsrad({
  tab,
  frame,
  setProfilerOppna,
  setExportOppen,
  setInstallningarOppna,
  setMeny,
  setSammanfatta,
  setSokOppen,
  setDopOmFlikId,
  stada,
  stadaTommaRader,
  stadaTommaKolumner,
  oppnaTabellverktyg,
  dubblettgrupper,
  aterta,
  egenVy,
}: Pick<
  SkalLage,
  | 'tab'
  | 'frame'
  | 'setProfilerOppna'
  | 'setExportOppen'
  | 'setInstallningarOppna'
  | 'setMeny'
  | 'setSammanfatta'
  | 'setSokOppen'
  | 'setDopOmFlikId'
> &
  Pick<
    Handlingar,
    | 'stada'
    | 'stadaTommaRader'
    | 'stadaTommaKolumner'
    | 'oppnaTabellverktyg'
    | 'dubblettgrupper'
    | 'aterta'
  > & { egenVy: boolean }) {
  const kanJobba = !!frame && !egenVy

  const ordnaMeny = (): (MenyPost | 'avdelare')[] => {
    const session = sessionslage()
    const poster: (MenyPost | 'avdelare')[] = [
      {
        etikett: t('Sortera…'),
        skal: tab && harSortering(tab) ? t('sorterad') : undefined,
        kor: () => oppnaTabellverktyg('sortera'),
      },
      {
        etikett: t('Filter…'),
        skal: tab && harFilter(tab) ? t('filter på') : undefined,
        kor: () => oppnaTabellverktyg('filter'),
      },
      {
        etikett: t('Dubbletter…'),
        skal: dubblettgrupper ? `${dubblettgrupper.antalGrupper}` : undefined,
        kor: () => oppnaTabellverktyg('dubbletter'),
      },
      'avdelare',
      {
        etikett: t('Gruppera och summera…'),
        skal: t('en rad per grupp, i en ny flik'),
        kor: () => setSammanfatta({ startkolumn: null }),
      },
      {
        etikett: t('Kolumnöversikt'),
        skal: t('vad är det här för fil?'),
        kor: () => oppnaVy({ typ: 'oversikt' }),
      },
      'avdelare',
      { etikett: t('Profiler…'), skal: t('spara arbetsgången och kör om den'), kor: () => setProfilerOppna(true) },
      { etikett: t('Byt namn på filen…'), genvag: 'F2', kor: () => tab && setDopOmFlikId(tab.id) },
    ]
    if (session.lage === 'redo') {
      poster.push('avdelare', { etikett: t('Fortsätt beta av resten…'), skal: session.namn, kor: aterta })
    }
    return poster
  }

  const oppnaMeny = (e: MouseEvent, poster: (MenyPost | 'avdelare')[]) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setMeny({ x: r.left, y: r.bottom + 4, poster })
  }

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
              class="knapp"
              title={t('Trimma, slå ihop mellanslag, byt skiftläge, ta bort tomma rader och kolumner.')}
              onClick={(e) =>
                oppnaMeny(e, stadMeny(stada, { tommaRader: stadaTommaRader, tommaKolumner: stadaTommaKolumner }))
              }
            >
              {t('Städa')} ▾
            </button>
            <button
              class="knapp"
              title={t('Sortera, filtrera, hitta dubbletter, gruppera och summera.')}
              onClick={(e) => oppnaMeny(e, ordnaMeny())}
            >
              {t('Ordna')} ▾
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
