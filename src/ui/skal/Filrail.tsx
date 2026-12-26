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
 * Fillistan till vänster: ett kort per öppen fil.
 *
 * Filerna är det man arbetar med, så de står där man ser dem hela tiden, i
 * stället för som flikar i en rad. Kortet säger vad filen är — antal rader
 * och kolumner, och vilket system den ser ut att komma från — och ett kryss
 * på två kort fäller ut jobbvalet överst i arbetsytan (se `Jobbval`).
 */
export function Filrail({
  tab,
  dopOmFlikId,
  setDopOmFlikId,
  setMeny,
  valdaFiler,
  setValdaFiler,
  oppnaFiler,
  aterta,
}: Pick<SkalLage, 'tab' | 'dopOmFlikId' | 'setDopOmFlikId' | 'setMeny' | 'valdaFiler' | 'setValdaFiler'> &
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


  return (
    <aside class="filrail" aria-label={t('Filer')}>
      <h3 class="filrail__rubrik">
        {t('Filer')}
        {alla.length > 0 && <span class="panel__rubrik__antal">{alla.length}</span>}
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
        <span>{t(alla.length === 0 ? 'Släpp filer här' : 'Släpp fler filer här')}</span>
        <span class="filrail__slapp__valj">{t('eller välj…')}</span>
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
  return (
    <div
      class={`filkort${aktiv ? ' filkort--aktiv' : ''}${vald ? ' filkort--vald' : ''}`}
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
      <div class="filkort__kropp">
        {redigerar ? (
          <Fliknamnsfalt tab={tab} onKlar={onKlarDopOm} />
        ) : (
          <button
            class="filkort__namn"
            title={tab.frame.name}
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
        <span class="filkort__fakta">
          {raderText(tab.frame.rowCount)} · {kolumnerText(tab.frame.columns.length)}
        </span>
        {/*
          Läget på en rad: källa, och vad som gjorts med filen. Det är så man
          ser vilken av tre lika filer som är den städade, utan att öppna var
          och en.
        */}
        {(kalla || iVerkstad || sorterad || filtrerad || andrad) && (
          <span class="filkort__marken">
            {kalla && <span class="filkort__kalla">{kalla}</span>}
            {sorterad && <span class="filkort__lage">{t('sorterad')}</span>}
            {filtrerad && <span class="filkort__lage">{t('filter på')}</span>}
            {andrad && <span class="filkort__lage">{t('ändrad')}</span>}
            {iVerkstad && (
              <span class="filkort__kalla filkort__kalla--verkstad" title={t('Påbörjad sammanslagning med rader kvar att beta av')}>
                {t('påbörjad')}
              </span>
            )}
          </span>
        )}
      </div>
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
