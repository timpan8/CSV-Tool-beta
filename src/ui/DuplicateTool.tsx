import { useMemo, useState } from 'preact/hooks'
import { Verktygsyta } from './yta/Verktygsyta.js'
import { Notis, Val } from './parts.js'
import type { Column, Frame } from '../core/types.js'
import { visibleColumns } from '../core/frame/frame.js'
import {
  TOM_DUBBLETTNYCKEL,
  hittaDubbletter,
  type Behall,
  type Dubblettnyckel,
} from '../core/ops/duplicates.js'
import { formatCount } from '../core/locale/sv.js'
import { grupper as grupperText, rader as raderText, t, tf, tj } from './sprak.js'

/**
 * Dubbletter.
 *
 * Nyckeln är hela frågan. En hel rad hittar bara exakta kopior, och två poster
 * om samma person skiljer sig nästan alltid på något — ett kundnummer, ett
 * datum. Därför står nyckelkolumnerna först i panelen, och siffran uppdateras
 * medan man kryssar.
 */
export function DuplicateTool(props: {
  frame: Frame
  revision: number
  /** Nyckeln som dubblettvyn är påslagen med, eller null när den är av. */
  nyckel: Dubblettnyckel | null
  onNyckel: (nyckel: Dubblettnyckel | null) => void
  /** Vilken rad i varje grupp som stannar. Bor i appen, eftersom rutnätet ritar valet. */
  /**
   * Nyckeln man kryssade senast, när vyn är av. Panelen minns den mellan
   * öppningarna, eftersom vyn släcks med panelen och det vore dumt att få
   * kryssa om allt för att titta igen.
   */
  startnyckel?: Dubblettnyckel
  onUtkast?: (nyckel: Dubblettnyckel) => void
  behall: Behall
  onBehall: (behall: Behall) => void
  /** Antal grupper där användaren pekat ut en annan rad än förvalet. */
  egnaVal: number
  onTaBort: (nyckel: Dubblettnyckel, behall: Behall) => void
  onStang: () => void
  /**
   * Lika kolumner: par där den ena till största del har samma värden som
   * den andra. En egen del i panelen, skild från radhanteringen.
   */
  lika: {
    par: { kolumn: Column; annan: Column; andel: number; ton: number }[]
    /** Tonerna syns i tabellen. */
    fargar: boolean
    onFargar: (pa: boolean) => void
    onLaggIntill: (kolumn: Column, annan: Column) => void
    onDolj: (kolumn: Column) => void
  }
}) {
  const { frame } = props
  const visas = props.nyckel !== null
  /**
   * Nyckeln bor i panelen tills man ber om att se dubbletterna.
   *
   * Annars skulle varje kryss i kolumnlistan dölja rader direkt — man
   * beskriver vad som räknas som lika, och det är inte samma sak som att
   * säga att resten ska försvinna.
   */
  const [utkast, setUtkast] = useState<Dubblettnyckel>(props.nyckel ?? props.startnyckel ?? TOM_DUBBLETTNYCKEL)
  const nyckel = props.nyckel ?? utkast
  const kolumner = visibleColumns(frame)

  // Räknas alltid på hela ramen, aldrig på den filtrerade vyn: en dubblett
  // vars partner ligger utanför vyn är fortfarande en dubblett.
  const grupper = useMemo(
    () => hittaDubbletter(frame, nyckel),
    [frame, props.revision, nyckel],
  )

  const andra = (delta: Partial<Dubblettnyckel>) => {
    const ny = { ...nyckel, ...delta, strunta: { ...nyckel.strunta, ...(delta.strunta ?? {}) } }
    setUtkast(ny)
    props.onUtkast?.(ny)
    // Är vyn redan på ska den följa med ändringen direkt.
    if (visas) props.onNyckel(ny)
  }

  const vaxlaKolumn = (id: string) => {
    const valda = nyckel.kolumner.length === 0 ? kolumner.map((c) => c.id) : nyckel.kolumner
    const nya = valda.includes(id) ? valda.filter((x) => x !== id) : [...valda, id]
    andra({ kolumner: nya })
  }

  const valda = nyckel.kolumner.length === 0 ? kolumner.map((c) => c.id) : nyckel.kolumner

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Dubbletter')}
      underrubrik={
        grupper.antalGrupper === 0
          ? t('Inga dubbletter med den här nyckeln')
          : `${grupperText(grupper.antalGrupper)} · ${raderText(grupper.antalRader)}`
      }
      onStang={props.onStang}
      fot={{
        // *Stäng*, inte *Avbryt*: panelen är inget formulär, och Avbryt lät
        // som att dubblettvyn skulle gå tillbaka — det gjorde den inte, och
        // man fick in i panelen igen för att slå av den (Tim, 2026-12-27).
        // Nu släcks vyn när panelen stängs (se `Skal`), så Stäng är vägen
        // tillbaka. Medan panelen är uppe finns *Slå av dubblettvyn* som
        // visar alla rader utan att stänga.
        sekundar: { etikett: t('Stäng'), kor: props.onStang },
        extra: visas ? [{ etikett: t('Slå av dubblettvyn'), kor: () => props.onNyckel(null) }] : undefined,
        // Borttagningen är verktygets poäng och därför primär — men röd, och
        // avstängd tills det finns något att ta bort.
        primar: {
          etikett: tf('Ta bort {0}', raderText(grupper.antalOverflodiga)),
          kan: grupper.antalOverflodiga > 0,
          fara: true,
          kor: () => props.onTaBort(nyckel, props.behall),
        },
      }}
    >
      {/*
        Siffrorna först. Frågan man kom hit med är *finns det dubbletter?*,
        och svaret ska inte ligga under en kolumnlista.
      */}
      <div class="dubb__tal">
        <div class={`talruta talruta--liten${grupper.antalGrupper > 0 ? ' talruta--varn' : ''}`}>
          <b>{formatCount(grupper.antalGrupper)}</b>
          <span>
            {t(grupper.antalGrupper === 1 ? 'grupp med lika rader' : 'grupper med lika rader')}
            {grupper.antalGrupper > 0 && ` · ${raderText(grupper.antalRader)}`}
          </span>
        </div>
        <div class="talruta talruta--liten">
          <b>{formatCount(grupper.antalOverflodiga)}</b>
          <span>{t('skulle tas bort')}</span>
        </div>
      </div>
      {grupper.antalGrupper > 0 && (
        <p class="verktyg__sammanfattning dubb__not">
          {grupper.antalHeltLika === grupper.antalGrupper
            ? t('Alla grupper är identiska i varje kolumn — de kan tas bort utan att du tittar.')
            : tf(
                '{0} av grupperna skiljer sig utanför nyckeln — den ena raden kan bära uppgifter den andra saknar.',
                formatCount(grupper.antalGrupper - grupper.antalHeltLika),
              )}
        </p>
      )}

      {props.lika.par.length > 0 && (
        <section class="likadel" aria-label={t('Lika kolumner')}>
          <div class="likadel__topp">
            <span class="likadel__rubrik">{t('Lika kolumner')}</span>
            <label class="likadel__farg">
              <input type="checkbox" checked={props.lika.fargar} onChange={(e) => props.lika.onFargar((e.currentTarget as HTMLInputElement).checked)} />
              {t('Färga i tabellen')}
            </label>
          </div>
          <p class="likadel__text">
            {t('Kolumner som till största del har samma värden som en annan. Oftast samma fält två gånger.')}
          </p>
          <ul class="likadel__lista">
            {props.lika.par.map((p) => (
              <li class="likadel__rad" key={p.kolumn.id}>
                <span class={`likadel__ton lik-${p.ton}`} aria-hidden="true" />
                <span class="likadel__namn">
                  <b>{p.kolumn.name}</b> ≈ <b>{p.annan.name}</b>
                  <span class="likadel__andel">{`${Math.round(p.andel * 100)} %`}</span>
                </span>
                <button class="lank" onClick={() => props.lika.onLaggIntill(p.kolumn, p.annan)}>
                  {t('Lägg intill')}
                </button>
                <button class="lank" onClick={() => props.lika.onDolj(p.kolumn)}>
                  {t('Dölj')}
                </button>
              </li>
            ))}
          </ul>
          {props.lika.par.length > 1 && (
            <button
              class="lank"
              onClick={() => {
                for (const p of props.lika.par) props.lika.onLaggIntill(p.kolumn, p.annan)
              }}
            >
              {t('Lägg alla intill varandra')}
            </button>
          )}
        </section>
      )}

      <div class="falt">
        <span class="falt__etikett">{t('Rader räknas som lika när de stämmer i')}</span>
        <div class="slaihop__chips">
          {kolumner.map((c) => (
            <label class={`chip${valda.includes(c.id) ? ' chip--pa' : ''}`} key={c.id}>
              <input type="checkbox" checked={valda.includes(c.id)} onChange={() => vaxlaKolumn(c.id)} />
              {c.name}
            </label>
          ))}
        </div>
        <p class="verktyg__sammanfattning">
          {nyckel.kolumner.length === 0
            ? t('Alla kolumner: en hel rad måste vara identisk. Kryssa ur det som får skilja sig, som ett löpnummer.')
            : t('Bara de ikryssade jämförs. Resten får skilja sig.')}
        </p>
      </div>

      <div class="falt">
        <span class="falt__etikett">{t('Visa')}</span>
        <Val
          varden={[
            { varde: 'alla' as const, etikett: 'Alla rader' },
            { varde: 'dubbletter' as const, etikett: 'Bara dubbletterna' },
          ]}
          valt={visas ? 'dubbletter' : 'alla'}
          onValj={(v) => props.onNyckel(v === 'dubbletter' ? nyckel : null)}
        />
        {visas && (
          <p class="verktyg__sammanfattning">
            {t('Grupperna ligger intill varandra, med en linje mellan dem.')}
          </p>
        )}
      </div>


      <details class="flerval">
        <summary>{t('Fler val')}</summary>
      <div class="falt">
        <span class="falt__etikett">{t('Strunta i')}</span>
        <div class="faltrad">
          <label class="kryss">
            <input
              type="checkbox"
              checked={nyckel.strunta.skiftlage}
              onChange={(e) =>
                andra({ strunta: { ...nyckel.strunta, skiftlage: (e.currentTarget as HTMLInputElement).checked } })
              }
            />
            {t('VERSALER')}
          </label>
          <label class="kryss">
            <input
              type="checkbox"
              checked={nyckel.strunta.blanksteg}
              onChange={(e) =>
                andra({ strunta: { ...nyckel.strunta, blanksteg: (e.currentTarget as HTMLInputElement).checked } })
              }
            />
            {t('Extra blanksteg')}
          </label>
          <label class="kryss">
            <input
              type="checkbox"
              checked={nyckel.strunta.diakriter}
              onChange={(e) =>
                andra({ strunta: { ...nyckel.strunta, diakriter: (e.currentTarget as HTMLInputElement).checked } })
              }
            />
            å ä ö
          </label>
        </div>
        {nyckel.strunta.diakriter && (
          <Notis ton="varning">
            {tj(
              'Med å ä ö bortstruket räknas {0} och {1} som samma ord. Det är ofta rätt för namn ur olika system, men det kan också slå ihop två personer som faktiskt heter olika.',
              <strong>För</strong>,
              <strong>For</strong>,
            )}
          </Notis>
        )}
      </div>

        <div class="falt">
        <label class="kryss">
          <input
            type="checkbox"
            checked={nyckel.tommaRaknas}
            onChange={(e) =>
              andra({ tommaRaknas: (e.currentTarget as HTMLInputElement).checked })
            }
          />
          {t('Räkna rader som är tomma i hela nyckeln som lika')}
        </label>
        </div>
      <div class="falt">
        <span class="falt__etikett">{t('Vid borttagning, behåll')}</span>
        <Val
          varden={[
            { varde: 'forsta' as const, etikett: 'Den första i filen' },
            { varde: 'sista' as const, etikett: 'Den sista i filen' },
            {
              varde: 'valda' as const,
              etikett: 'Den jag väljer',
              titel: 'Peka ut raden som ska stanna med ringen vid radnumret.',
            },
          ]}
          valt={props.behall}
          onValj={(v) => {
            props.onBehall(v)
            // Att välja rad kräver att grupperna syns. Att slå på vyn åt
            // användaren är billigare än att förklara varför inget händer.
            if (v === 'valda' && !visas) props.onNyckel(nyckel)
          }}
        />
        {props.behall === 'valda' ? (
          <p class="verktyg__sammanfattning">
            {t('Klicka på ringen vid radnumret för den rad som ska stanna i varje grupp.')}
            {props.egnaVal > 0
              ? ` ${tf(
                  '{0} av {1} grupper har ett eget val; resten behåller den första.',
                  formatCount(props.egnaVal),
                  formatCount(grupper.antalGrupper),
                )}`
              : ` ${t('Utan eget val stannar den första i filen.')}`}
          </p>
        ) : (
          <p class="verktyg__sammanfattning">
            {t(
              'Första och sista räknas i filens ordning, inte i den du tittar på nu — annars skulle valet betyda olika saker beroende på hur du sorterat. Borttagningen går att ångra.',
            )}
          </p>
        )}
      </div>
      </details>
    </Verktygsyta>
  )
}
