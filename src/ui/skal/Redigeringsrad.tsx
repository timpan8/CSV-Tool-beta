import { canRedo, canUndo, harFilter, harSortering, marken, redo, setActiveColumn, undo } from '../../state/store.js'
import { visibleColumns } from '../../core/frame/frame.js'
import { rect } from '../../state/selection.js'
import { hintarFor } from '../grid/hintar.js'
import { minneslage, minnestraffFor } from '../../state/minne.js'
import type { Tab } from '../../state/store.js'
import { redanAutomatiskt } from './minne.js'
import { oppnaVy } from '../../state/vylage.js'
import { Redigeringsfalt } from '../Redigeringsfalt.jsx'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/*
 * Verktygsfältet: samma rad som i dagens beta — Ångra, Gör om, Sortera,
 * Filter, Dubbletter, Städa ▾, Sammanfatta — fast utan *Flera filer*, som
 * nu väljs i fillistan, och utan Pivot, som vilar. Tim ville ha tillbaka
 * den här raden som den är (2026-12-26) efter att remsan med kort och orden
 * i app-raden båda kändes fel: knapparna med ikon och ord, i tre grupper,
 * är lätta att hitta och tar en rad. Sortera, Filter och Dubbletter
 * växlar: ett klick öppnar panelen, nästa stänger den.
 *
 * Raden ligger överst i arbetsytan, under jobbkorten. Spaltläget från
 * inställningen finns inte i det nya skalet: fillistan tar den platsen.
 */
export function byggRedigeringsfalt({
  tab,
  frame,
  rev,
  tabellverktyg,
  setSammanfatta,
  dubblettgrupper,
  vaxlaTabellverktyg,
  egenVy,
}: Pick<SkalLage, 'tab' | 'frame' | 'rev' | 'tabellverktyg' | 'setSammanfatta'> &
  Pick<Handlingar, 'dubblettgrupper' | 'vaxlaTabellverktyg'> & { egenVy: boolean }) {
  return (
    frame && tab && !egenVy ? (
      <Redigeringsfalt
        lage="rad"
        angra={{ kan: canUndo(tab), antal: tab.cursor, kor: () => undo(tab) }}
        goraOm={{ kan: canRedo(tab), kor: () => redo(tab) }}
        sortera={{
          antal: harSortering(tab) ? tab.viewSpec.sortering!.length : 0,
          oppen: tabellverktyg === 'sortera',
          kor: () => vaxlaTabellverktyg('sortera'),
        }}
        filter={{
          antal: harFilter(tab) ? tab.viewSpec.filter!.regler.length : 0,
          oppen: tabellverktyg === 'filter',
          kor: () => vaxlaTabellverktyg('filter'),
        }}
        dubbletter={{
          antal: dubblettgrupper ? dubblettgrupper.antalGrupper : null,
          oppen: tabellverktyg === 'dubbletter',
          lika: marken.value === 'pa' ? hintarFor(frame, rev).lika.size : 0,
          kor: () => vaxlaTabellverktyg('dubbletter'),
        }}
        // Städa öppnar panelen till höger direkt, som de andra tre: där står
        // varje städning med antal celler och en rad om vad den gör. Listan
        // som fälldes ned från knappen är borta.
        // Siffran på Städa är vad Minnet känner igen i filen: det är där
        // städningen sker (Tim, 2026-12-26). Minnet-knappen är bara listan.
        // Verktyg: kolumnpanelen utan att behöva veta att rubriken är klickbar
        // (Tim, 2026-12-27). Står man inte i någon kolumn tas den första.
        verktyg={{
          oppen: tabellverktyg === 'kolumnverktyg',
          antal: tab.markering ? rect(tab.markering).k2 - rect(tab.markering).k1 + 1 : 1,
          kor: () => {
            if (!tab.activeColumnId) {
              const forsta = visibleColumns(frame)[0]
              if (forsta) setActiveColumn(forsta.id)
            }
            vaxlaTabellverktyg('kolumnverktyg')
          },
        }}
        stada={{ antal: minnestraffar(tab, rev), oppen: tabellverktyg === 'stada', kor: () => vaxlaTabellverktyg('stada') }}
        minne={{ oppen: tabellverktyg === 'minne', kor: () => vaxlaTabellverktyg('minne') }}
        sammanfatta={() => setSammanfatta({ startkolumn: null })}
        oversikt={() => oppnaVy({ typ: 'oversikt' })}
      />
    ) : null
  )
}

/**
 * Vad Minnet känner igen i filen och som är kvar att göra: rader, kolumner,
 * en ordning som inte stämmer och verktyg som inte redan kördes automatiskt.
 * Noll när Minnet är av.
 */
function minnestraffar(tab: Tab, rev: number): number {
  if (minneslage.value !== 'pa') return 0
  const traff = minnestraffFor(tab.frame, rev)
  const redan = redanAutomatiskt(tab)
  const verktyg = traff.verktyg.filter((v) => !redan.has(v.regel.id)).length
  return traff.rader.size + traff.kolumner.length + (traff.ordning ? 1 : 0) + verktyg
}
