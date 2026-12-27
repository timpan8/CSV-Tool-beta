import type { Column, Frame } from '../../core/types.js'
import { columnIndex, visibleColumns } from '../../core/frame/frame.js'
import { rect } from '../../state/selection.js'
import { hintarFor, likaPar } from '../grid/hintar.js'
import { TOMT_FILTER } from '../../core/ops/filter.js'
import {
  notify,
  openFrame,
  marken,
  sattDubbletter,
  sattFilter,
  sattSortering,
  setForhandsvisning,
  setViewSpec,
  sorteraOm,
  sorteringenArInaktuell,
  undo,
  type Tab,
} from '../../state/store.js'
import { tillampaForhandsvisning } from '../../state/edits.js'
import { DuplicateTool } from '../DuplicateTool.jsx'
import { FilterTool } from '../FilterTool.jsx'
import { Inspector } from '../Inspector.jsx'
import { SortTool } from '../SortTool.jsx'
import { celler, kolumner as kolumnerText, t } from '../sprak.js'
import { Verktyg } from '../verktyg.jsx'
import { Flerkolumnverktyg, Kolumnverktyg, Stadapanel } from './Verktygshub.jsx'
import { Minnespanel } from './Minnespanel.jsx'
import { komIhagTid, medKomIhag, verktygsforslag } from './minne.js'
import {
  filterFor,
  filterSomNamn,
  minneslage,
  minnet,
  sorteringFor,
  sorteringSomNamn,
  sparaFilter,
  sparaSortering,
} from '../../state/minne.js'
import { rensaSortering } from '../../state/store.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/**
 * Högerpanelen: ett tabellverktyg, ett kolumnverktyg eller inspektören.
 *
 * Ett i taget, i den ordningen — se `oppnaTabellverktyg`.
 */
export function Hogerpanel({
  s,
  h,
  tab,
  frame,
  verktygKolumner,
  aktivKolumn,
}: {
  s: SkalLage
  h: Handlingar
  tab: Tab
  frame: Frame
  /** Verktygets kolumner, de som fortfarande finns. */
  verktygKolumner: Column[]
  aktivKolumn: Column | null
}) {
  const {
    rev,
    tabellverktyg,
    setTabellverktyg,
    verktyg,
    behall,
    setBehall,
    dubblettnycklar,
    egnaBehallna,
    setEgnaBehallna,
  } = s
  const {
    tillampaUrval,
    taBortDubbletter,
    stangVerktyg,
    sattTyp,
    visaOgiltiga,
    dopOmKolumn,
    dupliceraKolumn,
    taBortKolumn,
    filtreraKolumn,
    oppnaVerktyg,
  } = h
  if (tabellverktyg === 'stada') {
    return (
      <Stadapanel
        tab={tab}
        frame={frame}
        rev={rev}
        aktivKolumn={aktivKolumn}
        onStang={() => setTabellverktyg(null)}
        onVisaMinnet={() => setTabellverktyg('minne')}
      />
    )
  }
  if (tabellverktyg === 'minne') {
    return (
      <Minnespanel frame={frame} rev={rev} onStang={() => setTabellverktyg(null)} onOppnaStada={() => setTabellverktyg('stada')} />
    )
  }
  // Två eller fler markerade kolumner: valen för dem tillsammans.
  const markerade = (() => {
    if (!tab.markering) return []
    const r = rect(tab.markering)
    return r.k2 > r.k1 ? visibleColumns(frame).slice(r.k1, r.k2 + 1) : []
  })()
  if (tabellverktyg === 'kolumnverktyg' && markerade.length >= 2) {
    return (
      <Flerkolumnverktyg
        kolumner={markerade}
        oppnaVerktyg={oppnaVerktyg}
        vaxlaDold={h.vaxlaDold}
        onStang={() => setTabellverktyg(null)}
      />
    )
  }
  if (tabellverktyg === 'kolumnverktyg' && aktivKolumn) {
    return (
      <Kolumnverktyg
        rev={rev}
        kolumn={aktivKolumn}
        oppnaVerktyg={oppnaVerktyg}
        dopOmKolumn={dopOmKolumn}
        vaxlaDold={h.vaxlaDold}
        taBortKolumn={taBortKolumn}
        onStang={() => setTabellverktyg(null)}
      />
    )
  }
  /*
   * Snabbsortering och snabbfilter ur Minnet. Ett klick slår på, samma
   * klick igen slår av. Det som sparas är det som står i panelen just nu.
   */
  const snabbsortering = () => {
    if (minneslage.value !== 'pa') return undefined
    const nu = tab.viewSpec.sortering ?? []
    const nuNyckel = JSON.stringify(sorteringSomNamn(frame, nu))
    const poster = minnet.value.sorteringar.map((x) => ({
      id: x.id,
      namn: x.namn,
      kan: sorteringFor(frame, x) !== null,
      aktiv: JSON.stringify(x.nivaer) === nuNyckel,
    }))
    return {
      poster,
      onAnvand: (id: string) => {
        const x = minnet.value.sorteringar.find((y) => y.id === id)
        const nivaer = x ? sorteringFor(frame, x) : null
        if (!nivaer) return
        if (JSON.stringify(x!.nivaer) === nuNyckel) rensaSortering(tab)
        else sattSortering(tab, nivaer)
      },
      onSpara:
        nu.length > 0
          ? (namn: string) => notify(sparaSortering(namn, sorteringSomNamn(frame, nu)) ? t('Sorteringen ligger nu i Minnet.') : t('Den sorteringen låg redan i Minnet.'))
          : null,
      sparaEtikett: t('Spara sorteringen i Minnet…'),
      ledtext: t('Namn, till exempel Efternamn A–Ö'),
    }
  }
  const snabbfilter = () => {
    if (minneslage.value !== 'pa') return undefined
    const nu = tab.viewSpec.filter ?? TOMT_FILTER
    const nuSom = filterSomNamn(frame, nu)
    const nyckelFor = (x: { koppling: string; inverterat?: boolean; regler: unknown }) => JSON.stringify([x.koppling, x.inverterat === true, x.regler])
    const nuNyckel = nyckelFor(nuSom)
    const poster = minnet.value.filter.map((x) => ({
      id: x.id,
      namn: x.namn,
      kan: filterFor(frame, x) !== null,
      aktiv: nyckelFor(x) === nuNyckel,
    }))
    return {
      poster,
      onAnvand: (id: string) => {
        const x = minnet.value.filter.find((y) => y.id === id)
        const f = x ? filterFor(frame, x) : null
        if (!f) return
        if (nyckelFor(x!) === nuNyckel) sattFilter(tab, { ...nu, regler: [] })
        else sattFilter(tab, f)
      },
      onSpara:
        nuSom.regler.length > 0
          ? (namn: string) => notify(sparaFilter(namn, nuSom) ? t('Filtret ligger nu i Minnet.') : t('Det filtret låg redan i Minnet.'))
          : null,
      sparaEtikett: t('Spara filtret i Minnet…'),
      ledtext: t('Namn, till exempel Bara aktiva'),
    }
  }

  return (

    tabellverktyg === 'filter' ? (
      <FilterTool
        frame={frame}
        revision={rev}
        filter={tab.viewSpec.filter ?? TOMT_FILTER}
        startkolumn={tab.activeColumnId}
        onFilter={(f) => sattFilter(tab, f)}
        onTaBortSynliga={() => tillampaUrval(false)}
        onBehallSynliga={() => tillampaUrval(true)}
        onStang={() => setTabellverktyg(null)}
        snabb={snabbfilter()}
      />
    ) : tabellverktyg === 'dubbletter' ? (
      <DuplicateTool
        frame={frame}
        revision={rev}
        nyckel={tab.viewSpec.dubbletter ?? null}
        onNyckel={(n) => {
          setEgnaBehallna(new Map())
          sattDubbletter(tab, n)
        }}
        startnyckel={dubblettnycklar.current.get(tab.id)}
        onUtkast={(n) => dubblettnycklar.current.set(tab.id, n)}
        behall={behall}
        onBehall={setBehall}
        egnaVal={egnaBehallna.size}
        onTaBort={taBortDubbletter}
        onStang={() => setTabellverktyg(null)}
        lika={{
          par: likaPar(hintarFor(frame, rev)),
          fargar: marken.value === 'pa',
          onFargar: (pa) => {
            marken.value = pa ? 'pa' : 'av'
          },
          onLaggIntill: (kolumn, annan) => h.flyttaKolumn(kolumn.id, columnIndex(frame, annan.id) + 1),
          onDolj: (kolumn) => h.vaxlaDold(kolumn.id),
        }}
      />
    ) : tabellverktyg === 'sortera' ? (
      <SortTool
        frame={frame}
        nivaer={tab.viewSpec.sortering ?? []}
        inaktuell={sorteringenArInaktuell(tab)}
        aktivKolumn={tab.activeColumnId}
        onNivaer={(nivaer) => sattSortering(tab, nivaer)}
        onSorteraOm={() => sorteraOm(tab)}
        onStang={() => setTabellverktyg(null)}
        snabb={snabbsortering()}
      />
    ) : verktygKolumner.length > 0 && verktyg ? (
      <Verktyg
        namn={verktyg.id}
        kolumner={verktygKolumner}
        frame={frame}
        dataRevision={tab.dataRevision}
        visaBara={tab.viewSpec.visaBara}
        onVisaBara={(v) => setViewSpec(tab, { visaBara: v })}
        onForhandsvisning={(f) => setForhandsvisning(tab, f)}
        onTillampa={(f) => {
          const antal = tillampaForhandsvisning(tab, f)
          stangVerktyg()
          const forsta = f[0]
          if (!forsta) return
          const nya = f.reduce((n, x) => n + x.nyaKolumner.length, 0)
          const angra = { etikett: t('Ångra'), kor: () => undo(tab) }
          const forslag = verktygsforslag(f.map((x) => x.profil))
          notify(
            nya === 0
              ? `${forsta.etikett}${f.length > 1 ? ` i ${kolumnerText(f.length)}` : ''} — ${celler(antal)} skrevs om.`
              : `${forsta.etikett} — ${kolumnerText(nya)} med ${celler(antal)} ifyllda.`,
            forslag ? { atgard: medKomIhag(angra, forslag), tid: komIhagTid() } : { atgard: angra },
          )
        }}
        onNyFlik={(resultat, text) => {
          // Ordningen spelar roll: panelen stängs medan den här fliken
          // ännu är den aktiva, så att förhandsvisningen städas bort
          // från rätt flik innan `openFrame` byter till den nya.
          stangVerktyg()
          openFrame(resultat)
          notify(text)
        }}
        onStang={stangVerktyg}
      />
    ) : (
      <Inspector
        frame={frame}
        column={aktivKolumn}
        revision={rev}
        onSetType={(t) => aktivKolumn && sattTyp(aktivKolumn.id, t)}
        onFilterInvalid={() => aktivKolumn && visaOgiltiga(aktivKolumn.id)}
        onRename={() => aktivKolumn && dopOmKolumn(aktivKolumn.id)}
        onDuplicate={() => aktivKolumn && dupliceraKolumn(aktivKolumn.id)}
        onDelete={() => aktivKolumn && taBortKolumn(aktivKolumn.id)}
        onFiltreraVarde={(varde) =>
          aktivKolumn &&
          filtreraKolumn(aktivKolumn.id, { operator: 'iLista', varden: [varde] })
        }
        onVerktyg={(namn) => aktivKolumn && oppnaVerktyg(namn, aktivKolumn.id)}
      />
    )
  )
}
