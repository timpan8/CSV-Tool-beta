import { activeTabId, tabs } from '../../state/store.js'
import { oppnaJamfor } from '../../state/jamfor.js'
import { oppnaKombinera } from '../../state/kombinera.js'
import { oppnaSlaIhopMed } from '../../state/slaihop.js'
import { oppnaUppdateraMed } from '../../state/uppdatera.js'
import { stangVy, type Vytyp } from '../../state/vylage.js'
import { t, tf } from '../sprak.js'
import { Ikon } from './ikoner.jsx'
import type { SkalLage } from './lage.js'

/**
 * Valet av jobb när två eller fler filer är ikryssade.
 *
 * Fyra kort i en rad överst i arbetsytan, med en liten bild av vad som
 * händer med tabellerna: kolumner som läggs till, celler som skiljer sig,
 * rader som staplas, en tom rubrikrad som fylls. Tim ville se skillnaden
 * mellan jobben tydligare än tre knappar i fillistan kunde visa den — det
 * är bilden som skiljer dem åt, inte orden.
 *
 * Korten står kvar när man gått in i ett av jobben, som flikar: det man är
 * inne i är markerat, och ett klick på ett annat kort byter jobb direkt
 * utan att gå ut via tabellen. Tim: "man kan inte se vilken meny man
 * faktiskt är i, man måste komma ihåg vad man klickade på."
 */
export function Jobbval({
  tab,
  valdaFiler,
  setValdaFiler,
  vy,
}: Pick<SkalLage, 'tab' | 'valdaFiler' | 'setValdaFiler'> & { vy: Vytyp }) {
  const valda = tabs.value.filter((f) => valdaFiler.has(f.id))
  const aktivId =
    vy === 'slaihop'
      ? 'hamta'
      : vy === 'jamfor'
        ? 'jamfor'
        : vy === 'kombinera'
          ? 'stapla'
          : vy === 'uppdatera'
            ? 'uppdatera'
            : null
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
      bild: <Ikon monster="bbgg bbgg bbgg" />,
      kor: () => oppnaSlaIhopMed(stomme.id, kalla.id),
      forst: true,
    },
    {
      id: 'uppdatera',
      namn: t('Uppdatera ur fil'),
      text: tf('Skriv in nya värden från {0}', kalla.frame.name),
      titel: tf('Rader i {0} som finns i {1} får de nya värdena; inget annat rörs.', stomme.frame.name, kalla.frame.name),
      bild: <Ikon monster="bbbb bobb bbob" />,
      kor: () => oppnaUppdateraMed(stomme.id, kalla.id),
    },
    {
      id: 'jamfor',
      namn: t('Jämför'),
      text: t('Hitta skillnader och luckor'),
      titel: t('Två kolumner mot varandra: vad är lika, vad skiljer sig, vad saknas.'),
      bild: <Ikon monster="bbbg bobg bbog" />,
      kor: () => {
        activeTabId.value = stomme.id
        oppnaJamfor()
      },
    },
    {
      id: 'stapla',
      namn: t('Lägg ihop rader'),
      // Mallen (Fyll mall) är ett val inne i vyn, inte ett eget kort: båda
      // korten ledde till samma ställe (Tim, 2026-12-27).
      text: t('Samla flera listor i en, med eller utan mall'),
      titel: t('Filerna läggs på varandra, kolumner som betyder samma sak i samma spalt.'),
      bild: <Ikon monster="bbbb gggg gggg" />,
      kor: () => oppnaKombinera(),
    },
  ]

  const iVy = aktivId !== null
  return (
    <div
      class={`jobbval${iVy ? ' jobbval--vy' : ''}`}
      role={iVy ? 'tablist' : 'group'}
      aria-label={t('Vad vill du göra med filerna?')}
    >
      <div class="jobbval__rad">
        <span class="jobbval__text">
          {tf('{0} och {1}', stomme.frame.name, kalla.frame.name)}
          {valda.length > 2 && ` ${tf('+{0} till', valda.length - 2)}`}
          {!iVy && ` · ${t('Vad vill du göra?')}`}
        </span>
        {iVy ? (
          <button class="lank" onClick={() => stangVy()}>
            {t('‹ Tillbaka till tabellen')}
          </button>
        ) : (
          <button class="lank" onClick={() => setValdaFiler(new Set())}>
            {t('Avmarkera')}
          </button>
        )}
      </div>
      <div class="jobbval__kort">
        {kort.map((k) => {
          const aktiv = k.id === aktivId
          // Utan öppen vy är det första kortet det rekommenderade; i en vy är
          // det kortet man står i som lyser.
          const lyser = iVy ? aktiv : k.forst
          return (
            <button
              key={k.id}
              class={`jobbkort${lyser ? ' jobbkort--forst' : ''}`}
              role={iVy ? 'tab' : undefined}
              aria-selected={iVy ? aktiv : undefined}
              title={k.titel}
              onClick={() => {
                if (!aktiv) k.kor()
              }}
            >
              {k.bild}
              <span class="jobbkort__text">
                <b>{k.namn}</b>
                <span>{k.text}</span>
              </span>
              {lyser && !iVy && <span class="jobbkort__prick" aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
