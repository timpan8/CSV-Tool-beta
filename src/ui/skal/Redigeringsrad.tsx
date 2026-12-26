import { canRedo, canUndo, harFilter, harSortering, marken, redo, undo } from '../../state/store.js'
import { hintarFor } from '../grid/hintar.js'
import { minneslage, minnestraffFor } from '../../state/minne.js'
import type { Frame } from '../../core/types.js'
import { kolumner as kolumnerText, rader as raderText, t, tf } from '../sprak.js'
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
        stada={{
          oppen: tabellverktyg === 'stada',
          kor: () => vaxlaTabellverktyg('stada'),
          // Pricken: Minnet känner igen något i den här filen.
          prick: minnesprick(frame, rev),
        }}
        sammanfatta={() => setSammanfatta({ startkolumn: null })}
      />
    ) : null
  )
}

/** Pricken på Städa, med sin förklaring. Tom när Minnet inte känner igen något. */
function minnesprick(frame: Frame, rev: number): string | undefined {
  if (minneslage.value !== 'pa') return undefined
  const traff = minnestraffFor(frame, rev)
  const delar: string[] = []
  if (traff.rader.size > 0) delar.push(raderText(traff.rader.size))
  if (traff.kolumner.length > 0) delar.push(kolumnerText(traff.kolumner.length))
  if (delar.length === 0) return undefined
  return tf('Ur Minnet: {0} att städa bort', delar.join(` ${t('och')} `))
}
