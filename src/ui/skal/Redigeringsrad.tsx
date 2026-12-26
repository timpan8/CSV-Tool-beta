import { canRedo, canUndo, harFilter, harSortering, redo, undo } from '../../state/store.js'
import { Redigeringsfalt } from '../Redigeringsfalt.jsx'
import { t } from '../sprak.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'
import { stadMeny } from './menyer.js'

/*
 * Verktygsfältet: samma rad som i dagens beta — Ångra, Gör om, Sortera,
 * Filter, Dubbletter, Städa ▾, Sammanfatta — fast utan *Flera filer*, som
 * nu väljs i fillistan, och utan Pivot, som vilar. Tim ville ha tillbaka
 * den här raden som den är (2026-12-26) efter att remsan med kort och orden
 * i app-raden båda kändes fel: knapparna med ikon och ord, i tre grupper,
 * är lätta att hitta och tar en rad.
 *
 * Raden ligger överst i arbetsytan, under jobbkorten. Spaltläget från
 * inställningen finns inte i det nya skalet: fillistan tar den platsen.
 */
export function byggRedigeringsfalt({
  tab,
  frame,
  setMeny,
  setSammanfatta,
  dubblettgrupper,
  stada,
  stadaTommaRader,
  stadaTommaKolumner,
  oppnaTabellverktyg,
  egenVy,
}: Pick<SkalLage, 'tab' | 'frame' | 'setMeny' | 'setSammanfatta'> &
  Pick<
    Handlingar,
    'dubblettgrupper' | 'stada' | 'stadaTommaRader' | 'stadaTommaKolumner' | 'oppnaTabellverktyg'
  > & { egenVy: boolean }) {
  return (
    frame && tab && !egenVy ? (
      <Redigeringsfalt
        lage="rad"
        angra={{ kan: canUndo(tab), antal: tab.cursor, kor: () => undo(tab) }}
        goraOm={{ kan: canRedo(tab), kor: () => redo(tab) }}
        sortera={{
          antal: harSortering(tab) ? tab.viewSpec.sortering!.length : 0,
          kor: () => oppnaTabellverktyg('sortera'),
        }}
        filter={{
          antal: harFilter(tab) ? tab.viewSpec.filter!.regler.length : 0,
          kor: () => oppnaTabellverktyg('filter'),
        }}
        dubbletter={{
          antal: dubblettgrupper ? dubblettgrupper.antalGrupper : null,
          kor: () => oppnaTabellverktyg('dubbletter'),
        }}
        stada={(x, y) =>
          setMeny({
            x,
            y,
            poster: [
              ...stadMeny(stada, { tommaRader: stadaTommaRader, tommaKolumner: stadaTommaKolumner }),
              'avdelare',
              {
                etikett: t('Räkna först…'),
                skal: t('se hur många celler varje städning ändrar innan du kör'),
                kor: () => oppnaTabellverktyg('stada'),
              },
            ],
          })
        }
        sammanfatta={() => setSammanfatta({ startkolumn: null })}
      />
    ) : null
  )
}
