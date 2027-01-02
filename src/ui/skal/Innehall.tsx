import { useEffect } from 'preact/hooks'
import { bekrafta } from '../../state/bekraftelse.js'
import type { Column, Frame } from '../../core/types.js'
import {
  activeTabId,
  harFilter,
  marken,
  notify,
  openFrame,
  sattDubbletter,
  sattFilter,
  setViewSpec,
  setActiveColumn,
  setSelection,
  sparaNu,
  tabs,
  touch,
  undo,
  vaxlaSortering,
  type Tab,
} from '../../state/store.js'
import { columnIndex, findColumn, visibleColumns } from '../../core/frame/frame.js'
import { TYPE_BADGES, TYPE_LABELS } from '../../core/infer.js'
import type { ColumnId, ColumnType } from '../../core/types.js'

/** Typerna man kan välja i chippets meny; "tom" sätter man inte för hand. */
const TYPVAL: ColumnType[] = ['text', 'number', 'date', 'email', 'bool']
import { getCell } from '../../core/frame/column.js'
import { ersattInnehall } from '../../state/edits.js'
import {
  antecknaOmgang,
  bokforResultatflik,
  lamnaVerkstad,
  ogjortArbete,
  oppnaVerkstad,
  restRaderFor,
  verkstad,
} from '../../state/matchning.js'
import { stangPivot } from '../../state/pivot.js'
import { stangSlaIhop } from '../../state/slaihop.js'
import { stangVy, vylage } from '../../state/vylage.js'
import { EmptyState } from '../EmptyState.jsx'
import { VirtualGrid } from '../grid/VirtualGrid.jsx'
import { hintarFor } from '../grid/hintar.js'
import { minneslage, minnesforslag, minnestraffFor } from '../../state/minne.js'
import { korAutomatiskt, plockare } from './minne.js'
import { TOM_DUBBLETTNYCKEL } from '../../core/ops/duplicates.js'
import { Jamfor } from '../Jamfor.jsx'
import { Uppdatera } from '../Uppdatera.jsx'
import { Kombinera } from '../Kombinera.jsx'
import { Oversikt } from '../Oversikt.jsx'
import { Felgrans, type MenyPost } from '../parts.jsx'
import { Pivot } from '../Pivot.jsx'
import { SlaIhop } from '../SlaIhop.jsx'
import { t, tf } from '../sprak.js'
import { Verkstad } from '../Verkstad.jsx'
import type { Handlingar } from './handlingar.js'
import { Hogerpanel } from './Hogerpanel.jsx'
import { Lada } from './Lada.jsx'
import type { SkalLage } from './lage.js'

/**
 * Arbetsytan: den vy som ligger överst, annars rutnätet med sina paneler,
 * annars det tomma läget. Vilken det blir avgörs av `vylage`.
 */
export function Innehall({
  s,
  h,
  verktygKolumner,
  aktivKolumn,
}: {
  s: SkalLage
  h: Handlingar
  verktygKolumner: Column[]
  aktivKolumn: Column | null
}) {
  const {
    tab,
    frame,
    rev,
    behall,
    setMeny,
    setEgnaBehallna,
    oversiktOppen,
    smal,
    tabellverktyg,
  } = s
  const {
    oppnaFiler,
    oppnaExempel,
    oppnaExempelpar,
    oppnaExempelmall,
    aterta,
    sattTyp,
    visaOgiltiga,
    oppnaVerktyg,
    oppnaTabellverktyg,
    flyttaKolumn,
    inaktuellaRegelIder,
    dubblettgrupper,
    behallnaRader,
    markering,
    kolumnmenyposter,
    cellmenyposter,
    radmenyposter,
    tomrumsmeny,
    andraBredd,
    anpassaKolumnbredd,
    startaRedigering,
    avslutaRedigering,
  } = h
  const vy = vylage.value.typ
  /* Typchippets meny: en rad per typ, den nuvarande bockad. Samma typ igen låser den. */
  const typmenyposter = (id: ColumnId): MenyPost[] => {
    const col = tab ? findColumn(tab.frame, id) : undefined
    return TYPVAL.map((typ) => ({
      etikett: `${TYPE_BADGES[typ]}  ${t(TYPE_LABELS[typ])}`,
      aktiv: col?.type === typ,
      kor: () => sattTyp(id, typ),
    }))
  }
  // Verkstaden och kombineringen lägger sig över arbetsytan. Rutnätets egna
  // kontroller — sök, filterrad, statusrad och tabellverktygen — hör till en
  // tabell man inte längre tittar på, och skulle visa tal som inte gäller.
  const iVerkstaden = vy === 'verkstad'
  const iKombinera = vy === 'kombinera'

  /**
   * Var resultatet av ett flerfilsjobb landar: en ny flik, eller — när
   * användaren valt *i samma fil* — in i fliken `mal`, som ett ångra-steg.
   */
  const landa = (resultat: Frame, text: string, mal: string | null) => {
    const malflik = mal ? tabs.value.find((x) => x.id === mal) : undefined
    if (malflik) {
      ersattInnehall(malflik, resultat, text)
      activeTabId.value = malflik.id
      notify(text, { atgard: { etikett: t('Ångra'), kor: () => undo(malflik) } })
      return
    }
    openFrame(resultat)
    notify(text)
  }
  const iSlaIhop = vy === 'slaihop'
  const iJamfor = vy === 'jamfor'
  const iUppdatera = vy === 'uppdatera'
  const iPivot = vy === 'pivot'
  /*
   * Högerpanelen finns bara när ett verktyg är öppet. Inspektören som stod
   * där i vila är borta: det den visade finns i kolumnrubrikens meny, och
   * tabellen får bredden i stället.
   */
  const hintar = frame && marken.value === 'pa' ? hintarFor(frame, rev) : null

  // Notisens *Kom ihåg?* lägger ett förslag; panelen till höger öppnas på det.
  const forslag = minnesforslag.value
  useEffect(() => {
    if (forslag) oppnaTabellverktyg('minne')
  }, [forslag])

  // Reglerna med läget *automatiskt* körs en gång per öppnad fil.
  const flikar = tabs.value
  useEffect(() => {
    for (const flik of flikar) korAutomatiskt(flik)
  }, [flikar])
  const verktygUppe = tabellverktyg !== null || verktygKolumner.length > 0

  return (
    iJamfor ? (
      <Jamfor
        flikar={tabs.value.map((t) => ({ id: t.id, frame: t.frame, tab: t }))}
        aktivId={tab?.id ?? null}
        onKlar={(text, angra) =>
          notify(text, angra ? { atgard: { etikett: t('Ångra'), kor: angra } } : undefined)
        }
      />
    ) : iUppdatera ? (
      <Uppdatera
        flikar={tabs.value.map((t) => ({ id: t.id, frame: t.frame, tab: t }))}
        aktivId={tab?.id ?? null}
        onKlar={(text, angra) =>
          notify(text, angra ? { atgard: { etikett: t('Ångra'), kor: angra } } : undefined)
        }
      />
    ) : iSlaIhop ? (
      <SlaIhop
        flikar={tabs.value.map((t) => ({ id: t.id, frame: t.frame }))}
        aktivId={tab?.id ?? null}
        onFiler={oppnaFiler}
        onExempelpar={oppnaExempelpar}
        onSlaIhop={landa}
        onVerkstad={async (vansterTabId, hogerTabId, par, val) => {
          const vansterTab = tabs.value.find((t) => t.id === vansterTabId)
          const hogerTab = tabs.value.find((t) => t.id === hogerTabId)
          if (!vansterTab || !hogerTab) return
          /*
           * En ny sammanslagning skriver över den parkerade sessionen, och
           * det finns bara en. Utan frågan här hade precis den förlust som
           * `lamnaVerkstad` infördes för att stoppa kommit tillbaka genom en
           * annan dörr — efter att foten uttryckligen lovat motsatsen.
           */
          const gamla = verkstad.value
          const ogjort = gamla ? ogjortArbete(gamla) : 0
          if (
            ogjort > 0 &&
            !(await bekrafta({
              rubrik: t('Börja om sammanslagningen?'),
              text: tf(
                'Den påbörjade sammanslagningen {0} ↔ {1} har {2} beslut som inte finns någon annanstans.',
                gamla!.vansterNamn,
                gamla!.hogerNamn,
                ogjort,
              ),
              ok: t('Börja om'),
              fara: true,
            }))
          ) {
            return
          }
          stangSlaIhop()
          oppnaVerkstad(vansterTab, hogerTab, par, val)
        }}
      />
    ) : iKombinera ? (
      <Kombinera
        onKlar={landa}
        onFiler={oppnaFiler}
        onExempelmall={oppnaExempelmall}
      />
    ) : oversiktOppen && frame && tab ? (
      <Oversikt
        frame={frame}
        revision={rev}
        onValjKolumn={setActiveColumn}
        onVisaKolumn={h.vaxlaDold}
        onSetType={sattTyp}
        onVisaOgiltiga={visaOgiltiga}
        onVerktyg={oppnaVerktyg}
        onStang={() => stangVy('oversikt')}
      />
    ) : iPivot && frame ? (
      /*
       * `key` på flikens id, så att pivoten byggs om från grunden när man
       * byter fil: den nya fliken hämtar sin egen plan, eller fyra tomma
       * rutor. Nyckeln sitter på **gränsen** och inte på vyn inuti — ett
       * fångat fel lever i gränsens tillstånd, och en gräns utan egen nyckel
       * hade behållit felläget även efter att man bytt till en annan fil.
       */
      <Felgrans key={tab?.id} onStang={stangPivot}>
        <Pivot
          tabId={tab?.id ?? ''}
          frame={frame}
          revision={rev}
          onNyFlik={(resultat, text) => {
            openFrame(resultat)
            // Stäng vyn: fliken är hela poängen med knappen, och att bli kvar
            // i pivoten hade sett ut som att ingenting hände.
            stangPivot()
            notify(text)
          }}
          onStang={stangPivot}
        />
      </Felgrans>
    ) : iVerkstaden ? (
      <Verkstad
        onSlaIhop={(resultat, text) => {
          // Alltid en ny flik, aldrig en skrivning i en befintlig. Det är
          // det som gör att sessionen får leva vidare utan att en färdig
          // resultatflik kan ändras under händerna på den som tittar.
          const flik = openFrame(resultat)
          // Bokför fliken i sessionen, så att vägen tillbaka till resten
          // syns även när man står i det färdiga resultatet.
          bokforResultatflik(flik.id)
          // Skriv fliken direkt: omgångsräknaren nedan sparas efter 800 ms
          // och får inte hinna före resultatet den påstår finns.
          sparaNu()
          antecknaOmgang()
          notify(text, {
            // Notisen är enda platsen som säger att resten finns kvar, och
            // den försvinner. Med en åtgärd lever den dubbelt så länge och
            // blir dessutom vägen tillbaka i stället för bara ett besked.
            atgard: verkstad.value
              ? { etikett: t('Beta av resten'), kor: () => aterta() }
              : undefined,
          })
        }}
        onStang={lamnaVerkstad}
      />
    ) : frame && tab ? (
      <div
        class={`arbetsyta${verktygUppe ? ' arbetsyta--med-verktyg' : ''}${
          smal ? ' arbetsyta--smal' : ''
        }`}
      >
        <VirtualGrid
          tomt={tomtSkal(tab)}
          frame={frame}
          revision={rev}
          activeColumnId={tab.activeColumnId}
          viewSpec={tab.viewSpec}
          forhandsvisning={tab.forhandsvisning}
          sortering={tab.viewSpec.sortering ?? []}
          inaktuellaRegler={inaktuellaRegelIder}
          grupper={dubblettgrupper}
          behallnaRader={behallnaRader}
          restRader={tab ? restRaderFor(tab.id) : null}
          minnesRader={frame && minneslage.value === 'pa' ? minnestraffFor(frame, rev).rader : null}
          hintar={hintar}
          onDubbletter={(id) => {
            sattDubbletter(tab, { ...TOM_DUBBLETTNYCKEL, kolumner: [id] })
            oppnaTabellverktyg('dubbletter')
          }}
          onLika={(id, annanId, x, y) => {
            const annan = findColumn(frame, annanId)
            const egen = findColumn(frame, id)
            if (!annan || !egen) return
            setMeny({
              x,
              y,
              poster: [
                {
                  etikett: tf('Flytta intill {0}', annan.name),
                  kor: () => flyttaKolumn(id, columnIndex(frame, annanId) + 1),
                },
                'avdelare',
                { etikett: tf('Dölj {0}', egen.name), kor: () => h.vaxlaDold(id) },
                { etikett: tf('Ta bort {0}', egen.name), fara: true, kor: () => h.taBortKolumn(id) },
                'avdelare',
                {
                  etikett: t('Stäng av märkena'),
                  kor: () => {
                    marken.value = 'av'
                  },
                },
              ],
            })
          }}
          onBehall={
            behall === 'valda' && dubblettgrupper
              ? (fysisk) => {
                  const g = dubblettgrupper.grupp[fysisk] ?? 0
                  if (g === 0) return
                  setEgnaBehallna((nu) => new Map(nu).set(g, fysisk))
                }
              : null
          }
          markering={markering}
          redigerar={tab.redigerar}
          onSelectColumn={(id) => {
            // Står en redigerare i Minnet och väntar på ett kolumnnamn, går klicket dit.
            const plock = plockare.value
            if (plock && tabellverktyg === 'minne') {
              const col = findColumn(frame, id)
              if (col) plock(col.name, null)
              return
            }
            // Att markera en kolumn via rubriken tar fram kolumnpanelen, som i
            // betan — men bara när ingen panel står uppe. Står Städa eller
            // Sortera öppen byter man kolumn inuti den i stället för att
            // kastas över till kolumnverktygen.
            setActiveColumn(id)
            if (tabellverktyg === null) oppnaTabellverktyg('kolumnverktyg')
          }}
          onOpenColumnMenu={(id, x, y) => setMeny({ x, y, poster: kolumnmenyposter(id) })}
          onOpenCellMenu={(rad, kol, x, y) =>
            setMeny({ x, y, poster: cellmenyposter(rad, kol) })
          }
          onOpenRowMenu={(x, y) => setMeny({ x, y, poster: radmenyposter() })}
          onOpenTomrumMenu={(x, y) => setMeny({ x, y, poster: tomrumsmeny() })}
          onMoveColumn={flyttaKolumn}
          onResizeColumn={andraBredd}
          onAutofit={anpassaKolumnbredd}
          onOpenTypeMenu={(id, x, y) => setMeny({ x, y, poster: typmenyposter(id) })}
          onSortera={(id, lagg) => vaxlaSortering(tab, id, lagg)}
          onSelect={(sel) => {
            setSelection(tab, sel)
            // En cell till redigeraren i Minnet: kolumnen och värdet.
            const plock = plockare.value
            // Ett rubrikklick markerar hela kolumnen och har redan gått till
            // plockaren via onSelectColumn; bara en ensam cell räknas här.
            if (plock && sel && sel.ankareRad === sel.fokusRad && tabellverktyg === 'minne') {
              const c = visibleColumns(frame)[sel.fokusKol]
              const fysisk = frame.view[sel.fokusRad]
              if (c && fysisk !== undefined) plock(c.name, getCell(c, fysisk))
            }
            // Kolumnen man står i är den kortet i remsan och kolumnmenyn gäller.
            const kol = sel ? visibleColumns(frame)[sel.fokusKol] : undefined
            if (kol && kol.id !== tab.activeColumnId) setActiveColumn(kol.id)
          }}
          onStartEdit={startaRedigering}
          onCommitEdit={avslutaRedigering}
          onCancelEdit={() => {
            tab.redigerar = null
            touch()
          }}
        />
        {verktygUppe && (
          <Lada smal={smal} sida="hoger" etikett={t('Verktyg')}>
            <Hogerpanel
              s={s}
              h={h}
              tab={tab}
              frame={frame}
              verktygKolumner={verktygKolumner}
              aktivKolumn={aktivKolumn}
            />
          </Lada>
        )}
      </div>
    ) : (
      <EmptyState
        onFiler={oppnaFiler}
        onExempel={oppnaExempel}
        onExempelpar={oppnaExempelpar}
      />
    )
  )
}

/**
 * Förklaringen när en vy döljer alla rader, med vägen tillbaka.
 *
 * Dubblettvyn först: den gör tabellen tom så fort nyckeln inte hittar
 * något, och det är lätt att tro att filen är tom. Sedan filtret och sökningen.
 */
function tomtSkal(tab: Tab): { text: string; knapp: { etikett: string; kor: () => void } } | undefined {
  if (tab.viewSpec.dubbletter)
    return {
      text: t('Inga dubbletter med den här nyckeln. Dubblettvyn visar bara dubbletterna, så tabellen blir tom.'),
      knapp: { etikett: t('Slå av dubblettvyn'), kor: () => sattDubbletter(tab, null) },
    }
  if (harFilter(tab))
    return {
      text: t('Filtret döljer alla rader.'),
      knapp: { etikett: t('Slå av filtret'), kor: () => sattFilter(tab, { ...tab.viewSpec.filter!, regler: tab.viewSpec.filter!.regler.map((r) => ({ ...r, av: true })) }) },
    }
  if (tab.viewSpec.search)
    return {
      text: t('Sökningen träffar ingen rad.'),
      knapp: { etikett: t('Rensa sökningen'), kor: () => setViewSpec(tab, { search: '' }) },
    }
  return undefined
}
