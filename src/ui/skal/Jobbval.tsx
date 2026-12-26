import { activeTabId, tabs } from '../../state/store.js'
import { oppnaJamfor } from '../../state/jamfor.js'
import { oppnaKombinera } from '../../state/kombinera.js'
import { oppnaSlaIhopMed } from '../../state/slaihop.js'
import { t, tf } from '../sprak.js'
import type { SkalLage } from './lage.js'

/**
 * Valet av jobb när två eller fler filer är ikryssade.
 *
 * Fyra kort i en rad överst i arbetsytan, med en liten bild av vad som
 * händer med tabellerna: kolumner som läggs till, celler som skiljer sig,
 * rader som staplas, en tom rubrikrad som fylls. Tim ville se skillnaden
 * mellan jobben tydligare än tre knappar i fillistan kunde visa den — det
 * är bilden som skiljer dem åt, inte orden.
 */
export function Jobbval({
  tab,
  valdaFiler,
  setValdaFiler,
}: Pick<SkalLage, 'tab' | 'valdaFiler' | 'setValdaFiler'>) {
  const valda = tabs.value.filter((f) => valdaFiler.has(f.id))
  if (valda.length < 2) return null
  // Stommen är den aktiva filen när den är ikryssad, annars den första.
  const stomme = valda.find((f) => f.id === tab?.id) ?? valda[0]!
  const kalla = valda.find((f) => f.id !== stomme.id)!

  const kort = [
    {
      id: 'hamta',
      namn: t('Hämta kolumner'),
      text: tf('Lägg till uppgifter från {0}', kalla.frame.name),
      titel: tf('Rader ur {0} läggs bredvid raderna i {1}, matchat på en nyckel.', kalla.frame.name, stomme.frame.name),
      bild: <Rutnat farger={['b', 'b', 'g', 'g']} />,
      kor: () => oppnaSlaIhopMed(stomme.id, kalla.id),
      forst: true,
    },
    {
      id: 'jamfor',
      namn: t('Jämför'),
      text: t('Hitta skillnader och luckor'),
      titel: t('Två kolumner mot varandra: vad är lika, vad skiljer sig, vad saknas.'),
      bild: <Rutnat farger={['b', 'b', 'b', 'g']} avvik={[5, 10]} />,
      kor: () => {
        activeTabId.value = stomme.id
        oppnaJamfor()
      },
    },
    {
      id: 'stapla',
      namn: t('Lägg ihop rader'),
      text: t('Samla flera listor i en'),
      titel: t('Filerna läggs på varandra, kolumner som betyder samma sak i samma spalt.'),
      bild: <Rutnat farger={['b', 'b', 'b', 'b']} radfarg={['b', 'g', 'g']} />,
      kor: () => oppnaKombinera(),
    },
    {
      id: 'mall',
      namn: t('Fyll mall'),
      text: t('Följ en bestämd kolumnordning'),
      titel: t('En fil med bara rubriker bestämmer formen, data hämtas ur de filer du väljer.'),
      bild: <Rutnat farger={['g', 'g', 'g', 'g']} radfarg={['tom', 'g', 'g']} />,
      kor: () => oppnaKombinera(true),
    },
  ]

  return (
    <div class="jobbval" role="group" aria-label={t('Vad vill du göra med filerna?')}>
      <div class="jobbval__rad">
        <span class="jobbval__text">
          {tf('{0} och {1}', stomme.frame.name, kalla.frame.name)}
          {valda.length > 2 && ` ${tf('+{0} till', valda.length - 2)}`}
          {' · '}
          {t('Vad vill du göra?')}
        </span>
        <button class="lank" onClick={() => setValdaFiler(new Set())}>
          {t('Avmarkera')}
        </button>
      </div>
      <div class="jobbval__kort">
        {kort.map((k) => (
          <button
            key={k.id}
            class={`jobbkort${k.forst ? ' jobbkort--forst' : ''}`}
            title={k.titel}
            onClick={k.kor}
          >
            {k.bild}
            <span class="jobbkort__text">
              <b>{k.namn}</b>
              <span>{k.text}</span>
            </span>
            {k.forst && <span class="jobbkort__prick" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Ett rutnät 4×3 som bild av en tabell.
 *
 * `farger` ger kolumnernas färg, `radfarg` tar över per rad när den finns,
 * och `avvik` pekar ut enstaka celler som ska sticka ut (index rad·4+kolumn).
 */
function Rutnat(props: { farger: string[]; radfarg?: string[]; avvik?: number[] }) {
  const celler: string[] = []
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 4; k++) {
      const i = r * 4 + k
      celler.push(props.avvik?.includes(i) ? 'o' : (props.radfarg?.[r] ?? props.farger[k] ?? 'b'))
    }
  }
  return (
    <svg class="jobbkort__bild" viewBox="0 0 46 34" width="46" height="34" aria-hidden="true">
      {celler.map((f, i) => (
        <rect
          key={i}
          x={(i % 4) * 12}
          y={Math.floor(i / 4) * 12}
          width="10"
          height="10"
          rx="2"
          class={`jobbkort__cell jobbkort__cell--${f}`}
        />
      ))}
    </svg>
  )
}
