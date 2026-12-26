import { useState } from 'preact/hooks'
import type { Frame } from '../../core/types.js'
import { activeTabId, canUndo, harFilter, harSortering, tabs, type Tab } from '../../state/store.js'
import { verkstadForFlik } from '../../state/matchning.js'
import type { MenyPost } from '../parts.jsx'
import { kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
import { Fliknamnsfalt, stangFlik } from './Flikrad.jsx'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * Fillistan till vänster: en rad per öppen fil.
 *
 * Filerna är det man arbetar med, så de står där man ser dem hela tiden, i
 * stället för som flikar i en rad. Raden är smal med flit — kryss, namn och
 * systemet filen ser ut att komma från; rader och kolumner står i
 * tooltipen — och hela listan går att fälla ihop till en list när tabellen
 * behöver bredden. Ett kryss på två filer fäller ut jobbvalet överst i
 * arbetsytan (se `Jobbval`).
 */
export function Filrail({
  tab,
  dopOmFlikId,
  setDopOmFlikId,
  setMeny,
  valdaFiler,
  setValdaFiler,
  filrailOppen,
  setFilrailOppen,
  oppnaFiler,
  aterta,
}: Pick<
  SkalLage,
  | 'tab'
  | 'dopOmFlikId'
  | 'setDopOmFlikId'
  | 'setMeny'
  | 'valdaFiler'
  | 'setValdaFiler'
  | 'filrailOppen'
  | 'setFilrailOppen'
> &
  Pick<Handlingar, 'oppnaFiler' | 'aterta'>) {
  const [over, setOver] = useState(false)
  const alla = tabs.value
  // Bara kryss på filer som fortfarande finns; en stängd fil ska inte räknas.
  const valda = alla.filter((f) => valdaFiler.has(f.id))

  const vaxla = (id: string) =>
    setValdaFiler((nu) => {
      const ny = new Set(nu)
      if (ny.has(id)) ny.delete(id)
      else ny.add(id)
      return ny
    })


  if (!filrailOppen) {
    return (
      <aside class="filrail filrail--ihop" aria-label={t('Filer')}>
        <button
          class="filrail__falla"
          title={t('Visa fillistan')}
          aria-label={t('Visa fillistan')}
          aria-expanded={false}
          onClick={() => setFilrailOppen(true)}
        >
          ›
        </button>
        <span class="filrail__lodratt">
          {t('Filer')}
          {alla.length > 0 && ` ${alla.length}`}
        </span>
      </aside>
    )
  }

  return (
    <aside class="filrail" aria-label={t('Filer')}>
      <h3 class="filrail__rubrik">
        {t('Filer')}
        {alla.length > 0 && <span class="panel__rubrik__antal">{alla.length}</span>}
        <button
          class="filrail__falla"
          title={t('Fäll ihop fillistan')}
          aria-label={t('Fäll ihop fillistan')}
          aria-expanded={true}
          onClick={() => setFilrailOppen(false)}
        >
          ‹
        </button>
      </h3>
      <div class="filrail__lista">
        {alla.map((f) => (
          <Filkort
            key={f.id}
            tab={f}
            aktiv={f.id === tab?.id}
            vald={valdaFiler.has(f.id)}
            redigerar={dopOmFlikId === f.id}
            onKlarDopOm={() => setDopOmFlikId(null)}
            onVaxla={() => vaxla(f.id)}
            onMeny={(x, y) =>
              setMeny({
                x,
                y,
                poster: kortmeny(f, {
                  dopOm: () => setDopOmFlikId(f.id),
                  aterta,
                }),
              })
            }
          />
        ))}
      </div>
      <label
        class={`filrail__slapp${over ? ' filrail__slapp--over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOver(false)
          const filer = Array.from(e.dataTransfer?.files ?? [])
          if (filer.length > 0) oppnaFiler(filer)
        }}
      >
        <span>{t(alla.length === 0 ? 'Släpp filer här' : '+ Fler filer')}</span>
        <span class="filrail__slapp__valj">{t(alla.length === 0 ? 'eller välj…' : 'släpp eller välj')}</span>
        <input
          type="file"
          accept=".csv,.txt,.tsv,.xlsx,text/csv,text/plain"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => {
            const filer = Array.from((e.currentTarget as HTMLInputElement).files ?? [])
            if (filer.length > 0) oppnaFiler(filer)
            ;(e.currentTarget as HTMLInputElement).value = ''
          }}
        />
      </label>

      {valda.length === 1 && alla.length >= 2 && (
        <p class="filrail__tips">{t('Kryssa i en fil till, så får du välja vad du vill göra med dem.')}</p>
      )}
    </aside>
  )
}

function Filkort({
  tab,
  aktiv,
  vald,
  redigerar,
  onKlarDopOm,
  onVaxla,
  onMeny,
}: {
  tab: Tab
  aktiv: boolean
  vald: boolean
  redigerar: boolean
  onKlarDopOm: () => void
  onVaxla: () => void
  onMeny: (x: number, y: number) => void
}) {
  const sorterad = harSortering(tab)
  const filtrerad = harFilter(tab)
  const andrad = canUndo(tab)
  const kalla = gissaKalla(tab.frame)
  const iVerkstad = verkstadForFlik(tab.id) !== null
  const lage = [
    sorterad ? t('sorterad') : '',
    filtrerad ? t('filter på') : '',
    andrad ? t('ändrad') : '',
    iVerkstad ? t('påbörjad') : '',
  ].filter(Boolean)
  const fakta =
    `${raderText(tab.frame.rowCount)} · ${kolumnerText(tab.frame.columns.length)}` +
    (lage.length > 0 ? ` · ${lage.join(', ')}` : '')
  return (
    <div
      class={`filkort${aktiv ? ' filkort--aktiv' : ''}${vald ? ' filkort--vald' : ''}`}
      title={`${tab.frame.name}\n${fakta}`}
      onContextMenu={(e) => {
        e.preventDefault()
        onMeny(e.clientX, e.clientY)
      }}
    >
      <input
        type="checkbox"
        class="filkort__kryss"
        checked={vald}
        aria-label={tf('Välj {0} för att sätta ihop med en annan fil', tab.frame.name)}
        onChange={onVaxla}
      />
      {redigerar ? (
        <Fliknamnsfalt tab={tab} onKlar={onKlarDopOm} />
      ) : (
        <button
          class="filkort__namn"
          onClick={() => {
            activeTabId.value = tab.id
          }}
          onDblClick={(e) => {
            e.preventDefault()
            onMeny(e.clientX, e.clientY)
          }}
        >
          {tab.smutsig && '● '}
          {tab.frame.name || t('Namnlös')}
        </button>
      )}
      {/* Källan och läget på raden: det är så man ser vilken av tre lika
          filer som är den städade utan att öppna var och en. */}
      {iVerkstad ? (
        <span class="filkort__kalla filkort__kalla--verkstad">{t('påbörjad')}</span>
      ) : kalla ? (
        <span class="filkort__kalla">{kalla}</span>
      ) : null}
      {lage.length > 0 && !iVerkstad && <span class="filkort__punkt" aria-hidden="true" />}
      <button
        class="filkort__stang"
        aria-label={tf('Stäng {0}', tab.frame.name)}
        title={t('Stäng')}
        onClick={() => void stangFlik(tab)}
      >
        ✕
      </button>
    </div>
  )
}

function kortmeny(
  tab: Tab,
  h: { dopOm: () => void; aterta: () => void },
): (MenyPost | 'avdelare')[] {
  const poster: (MenyPost | 'avdelare')[] = [
    { etikett: t('Byt namn…'), genvag: 'F2', kor: h.dopOm },
  ]
  if (verkstadForFlik(tab.id)) {
    poster.push({ etikett: t('Fortsätt beta av resten…'), kor: h.aterta })
  }
  poster.push('avdelare', { etikett: t('Stäng'), kor: () => void stangFlik(tab) })
  return poster
}

/**
 * Gissar vilket system filen kommer från, på kolumnnamnen.
 *
 * Bara en etikett för ögat: fyra exporter om samma personer ser likadana ut
 * i en lista med filnamn, och det är systemet man tänker på, inte namnet.
 * Gissningen styr ingenting och göms när den inte träffar.
 */
export function gissaKalla(frame: Frame): string | null {
  const namn = new Set(frame.columns.map((c) => c.name.toLowerCase()))
  const har = (...k: string[]) => k.some((x) => namn.has(x))
  if (har('samaccountname', 'distinguishedname', 'userprincipalname') && !har('licens', 'license'))
    return 'AD'
  if (har('netid')) return 'NetID'
  if (har('licens', 'license', 'licenses')) return 'M365'
  if (har('anställningsnummer', 'anstallningsnummer', 'personalnummer', 'employeeid')) return 'HR'
  if (har('user_id', 'is_active', 'last_login')) return 'SQL'
  return null
}
