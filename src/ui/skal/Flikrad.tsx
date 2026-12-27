import { bekrafta } from '../../state/bekraftelse.js'
import { useEffect, useRef, useState } from 'preact/hooks'
import { formatCount } from '../../core/locale/sv.js'
import { activeTabId, closeTab, dopOmFlik, tabs, type Tab } from '../../state/store.js'
import { kastaVerkstad, ogjortArbete, verkstad, verkstadForFlik } from '../../state/matchning.js'
import { IkonOppna } from '../ikoner.jsx'
import type { MenyPost } from '../parts.jsx'
import { t, tf } from '../sprak.js'
import type { SkalLage } from './lage.js'

/**
 * Flikraden: en flik per öppen fil, med namnfält och meny — som i dagens
 * beta, plus ett kryss på varje flik. Kryssa i två filer så fälls jobbvalet
 * ut under raden (se `Jobbval`). Tim ville ha filerna kvar i överkanten
 * (2026-12-26) i stället för en lista till vänster; det enda som saknades
 * var att kunna markera flera.
 */
export function Flikrad({
  tab,
  dopOmFlikId,
  setDopOmFlikId,
  setMeny,
  valdaFiler,
  setValdaFiler,
}: Pick<SkalLage, 'tab' | 'dopOmFlikId' | 'setDopOmFlikId' | 'setMeny' | 'valdaFiler' | 'setValdaFiler'>) {
  const alla = tabs.value
  const valda = alla.filter((f) => valdaFiler.has(f.id)).length
  const vaxla = (id: string) =>
    setValdaFiler((nu) => {
      const ny = new Set(nu)
      if (ny.has(id)) ny.delete(id)
      else ny.add(id)
      return ny
    })
  /*
   * Ctrl-klick (Cmd på Mac) på fliknamnet lägger till eller tar bort fliken
   * i urvalet, som i en filhanterare; var urvalet tomt tas den aktiva fliken
   * med först, så att ctrl-klick på en andra fil ger två valda direkt.
   * Skift-klick väljer alla från den aktiva till den klickade. Vanligt
   * klick byter bara flik. (Tim, 2026-12-27: "markera flera genom att hålla
   * ner ctrl".)
   */
  const valjMed = (id: string, e: MouseEvent) => {
    if (e.shiftKey) {
      const fran = alla.findIndex((f) => f.id === tab?.id)
      const till = alla.findIndex((f) => f.id === id)
      if (fran < 0 || till < 0) return
      const [a, b] = fran < till ? [fran, till] : [till, fran]
      setValdaFiler(() => new Set(alla.slice(a, b + 1).map((f) => f.id)))
      return
    }
    setValdaFiler((nu) => {
      const ny = new Set(nu)
      if (ny.size === 0 && tab && tab.id !== id) ny.add(tab.id)
      if (ny.has(id)) ny.delete(id)
      else ny.add(id)
      return ny
    })
  }
  return (
    <>
      {alla.length > 0 && (
        <div class="flikrad">
          {alla.map((t) => (
            <FlikKnapp
              key={t.id}
              tab={t}
              aktiv={t.id === tab?.id}
              vald={valdaFiler.has(t.id)}
              onVaxla={() => vaxla(t.id)}
              onValjMed={(e) => valjMed(t.id, e)}
              iVerkstad={verkstadForFlik(t.id) !== null}
              redigerar={dopOmFlikId === t.id}
              onBorjaDopOm={() => setDopOmFlikId(t.id)}
              onKlarDopOm={() => setDopOmFlikId(null)}
              onMeny={(x, y) => setMeny({ x, y, poster: flikmeny(t, () => setDopOmFlikId(t.id)) })}
            />
          ))}
          {alla.length >= 2 && valda === 0 && (
            <span class="flikrad__tips">{t('Kryssa i två filer, eller ctrl-klicka dem, för att jämföra eller lägga ihop dem.')}</span>
          )}
          {valda === 1 && alla.length >= 2 && (
            <span class="flikrad__tips">{t('Kryssa i en fil till, så får du välja vad du vill göra med dem.')}</span>
          )}
          {valda >= 2 && (
            <span class="flikrad__tips flikrad__tips--valda">{tf('{0} filer valda', formatCount(valda))}</span>
          )}
        </div>
      )}
    </>
  )
}

export function FilValjare({ onFiler }: { onFiler: (files: File[]) => void }) {
  return (
    <label class="knapp knapp--ikon">
      <IkonOppna />
      {t('Öppna')}
      <input
        type="file"
        accept=".csv,.txt,.tsv,.xlsx,text/csv,text/plain"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = Array.from((e.currentTarget as HTMLInputElement).files ?? [])
          if (files.length > 0) onFiler(files)
          ;(e.currentTarget as HTMLInputElement).value = ''
        }}
      />
    </label>
  )
}

/**
 * Flikens meny: samma två saker som fliken själv kan, som text.
 *
 * Dubbelklicket och krysset finns kvar, men en meny är det man provar när
 * man inte vet att dubbelklicket finns — och den kan säga vad F2 gör.
 */
function flikmeny(tab: Tab, borjaDopOm: () => void): (MenyPost | 'avdelare')[] {
  return [
    { etikett: t('Byt namn…'), genvag: 'F2', kor: borjaDopOm },
    'avdelare',
    { etikett: t('Stäng'), kor: () => stangFlik(tab) },
  ]
}

/** Stänger fliken, med samma frågor oavsett om det var krysset eller menyn. */
export async function stangFlik(tab: Tab): Promise<void> {
  if (
    tab.smutsig &&
    !(await bekrafta({
      rubrik: tf('Stänga {0}?', tab.frame.name),
      text: t('Filen har ändringar som inte exporterats.'),
      ok: t('Stäng ändå'),
      fara: true,
    }))
  ) {
    return
  }
  /*
   * En stängd källfil tar verkstaden med sig.
   *
   * Sessionen bär fysiska radindex in i just den här ramen; utan den
   * finns inget att para ihop. Förut låg sessionen kvar som en zombie
   * med två döda flik-id och gick varken att nå eller städa, och
   * menyraden sa "ingen påbörjad sammanslagning" fast det fanns en.
   */
  const s = verkstad.value
  const iSession = s !== null && (s.vansterTabId === tab.id || s.hogerTabId === tab.id)
  if (iSession) {
    const ogjort = ogjortArbete(s)
    if (
      ogjort > 0 &&
      !(await bekrafta({
        rubrik: tf('Stänga {0}?', tab.frame.name),
        text: tf(
          'Filen används av en påbörjad sammanslagning med {0} beslut. Stänger du fliken går de förlorade.',
          ogjort,
        ),
        ok: t('Stäng ändå'),
        fara: true,
      }))
    ) {
      return
    }
    kastaVerkstad()
  }
  closeTab(tab.id)
}

function FlikKnapp({
  tab,
  aktiv,
  vald,
  onVaxla,
  onValjMed,
  iVerkstad,
  redigerar,
  onBorjaDopOm,
  onKlarDopOm,
  onMeny,
}: {
  tab: Tab
  aktiv: boolean
  /** Ikryssad för ett jobb med flera filer. */
  vald: boolean
  onVaxla: () => void
  /** Klick på namnet med ctrl/cmd/skift: välj flera. */
  onValjMed: (e: MouseEvent) => void
  /** Fliken hör till en påbörjad sammanslagning med rader kvar. */
  iVerkstad: boolean
  /** Namnet redigeras i ett fält i stället för att visas. */
  redigerar: boolean
  onBorjaDopOm: () => void
  onKlarDopOm: () => void
  onMeny: (x: number, y: number) => void
}) {
  return (
    <span
      class={`flik${aktiv ? ' flik--aktiv' : ''}${vald ? ' flik--vald' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault()
        onMeny(e.clientX, e.clientY)
      }}
    >
      <input
        type="checkbox"
        class="flik__kryss"
        checked={vald}
        aria-label={tf('Välj {0} för att sätta ihop med en annan fil', tab.frame.name)}
        title={t('Kryssa i två filer, eller ctrl-klicka dem, för att hämta kolumner, jämföra eller lägga ihop dem')}
        onChange={onVaxla}
      />
      {redigerar ? (
        <Fliknamnsfalt tab={tab} onKlar={onKlarDopOm} />
      ) : (
        <button
          class="flik__namn"
          style={{
            border: 0,
            background: 'transparent',
            padding: 0,
            color: 'inherit',
            font: 'inherit',
          }}
          title={t('Klicka för att visa filen. Ctrl-klick väljer flera, dubbelklick byter namn.')}
          aria-pressed={aktiv}
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey) {
              e.preventDefault()
              onValjMed(e)
              return
            }
            activeTabId.value = tab.id
          }}
          onDblClick={onBorjaDopOm}
        >
          {tab.smutsig && '● '}
          {tab.frame.name || t('Namnlös')}
        </button>
      )}
      {/*
        Märket följer med fliken, så att det syns även när man står i en helt
        annan fil. Utan det vore chippet i statusraden osynligt tills man
        råkade klicka på rätt flik.
      */}
      {iVerkstad && (
        <span class="flik__verkstad" title={t('Påbörjad sammanslagning med rader kvar att beta av')}>
          ⟡
        </span>
      )}
      <span class="flik__antal">{formatCount(tab.frame.rowCount)}</span>
      <button
        class="flik__stang"
        aria-label={tf('Stäng {0}', tab.frame.name)}
        onClick={() => stangFlik(tab)}
      >
        ✕
      </button>
    </span>
  )
}

/**
 * Namnfältet i fliken.
 *
 * Enter och blur sparar, Escape kastar. Ett fält i fliken i stället för en
 * dialog, eftersom namnet är det enda som ändras och det står redan där.
 * Sparas inget — tomt fält, samma namn — står det gamla kvar utan besked;
 * det är ingen händelse.
 */
export function Fliknamnsfalt({ tab, onKlar }: { tab: Tab; onKlar: () => void }) {
  const [namn, setNamn] = useState(tab.frame.name)
  const falt = useRef<HTMLInputElement>(null)
  // Escape avmonterar fältet, och avmonteringen ger ett blur — som annars
  // hade sparat det man just kastade.
  const klar = useRef(false)
  useEffect(() => {
    falt.current?.focus()
    falt.current?.select()
  }, [])
  const spara = () => {
    if (klar.current) return
    klar.current = true
    dopOmFlik(tab, namn)
    onKlar()
  }
  return (
    <input
      ref={falt}
      class="flik__namnfalt"
      aria-label={tf('Nytt namn för {0}', tab.frame.name)}
      value={namn}
      onInput={(e) => setNamn((e.currentTarget as HTMLInputElement).value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          spara()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          klar.current = true
          onKlar()
        }
        // Rutnätets tangentbordsgenvägar ska inte se tangenterna.
        e.stopPropagation()
      }}
      onBlur={spara}
    />
  )
}

