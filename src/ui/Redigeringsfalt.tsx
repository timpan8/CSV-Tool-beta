import type { ComponentChildren, JSX } from 'preact'
import { formatCount } from '../core/locale/sv.js'
import type { Verktygsfalt } from '../state/store.js'
import {
  IkonAngra,
  IkonDolda,
  IkonDubbletter,
  IkonFilter,
  IkonFleraFiler,
  IkonGorOm,
  IkonPivot,
  IkonSammanfatta,
  IkonSortera,
  IkonMinne,
  IkonOversikt,
  IkonVerktyg,
  IkonStada,
} from './ikoner.jsx'
import { t, tf } from './sprak.js'

/**
 * Redigeringsfältet: knapparna som verkar på det öppna dokumentet.
 *
 * De låg förut i samma rad som *Öppna* och *Exportera*, och raden var full.
 * Här står de för sig, i tre grupper: historiken, det som ändrar vyn, och
 * det som skapar eller ändrar data. Öppna, profiler och export är filens
 * ärenden och ligger kvar i app-raden. Fältet finns bara när rutnätet syns:
 * ingen fil, ingen rad — och flerfilsvyerna, som ersätter rutnätet, har
 * sina egna knappar.
 *
 * **Placeringen är användarens val.** `lage` styr om fältet ligger som en rad
 * under flikarna eller som en spalt till vänster om kolumnpanelen. Markupen
 * är densamma i båda; bara CSS:en byter riktning. Det är därför knapparna
 * behåller sin text även lodrätt — en ikon utan ord är ett memoryspel, och
 * texten är dessutom det namn tester och skärmläsare känner igen knappen på.
 */
export interface RedigeringsfaltProps {
  lage: Verktygsfalt
  angra: { kan: boolean; antal: number; kor: () => void }
  goraOm: { kan: boolean; kor: () => void }
  /**
   * Antal aktiva nivåer/regler/grupper; 0 eller null när verktyget är av.
   * `oppen` är om verktygets panel står uppe: knappen ser nedtryckt ut och
   * nästa klick stänger den.
   */
  sortera: { antal: number; oppen?: boolean; kor: () => void }
  filter: { antal: number; oppen?: boolean; kor: () => void }
  dubbletter: {
    antal: number | null
    oppen?: boolean
    /** Det finns lika kolumner: knappen lyser med en prick. */
    lika?: number
    kor: () => void
  }
  /**
   * Dolda kolumner: knappen finns bara när något är dolt, och öppnar en
   * meny med en rad per dold kolumn och *Visa alla*. Menyn öppnas av appen,
   * vid den punkt knappen anger. Utelämnad i gamla skalet.
   */
  dolda?: { antal: number; kor: (x: number, y: number) => void }
  /** Menyerna öppnas av appen, vid den punkt knappen anger. */
  /** Städa: siffran är vad Minnet känner igen i filen och kan städa bort. */
  /** Verktyg: kolumnverktygen för kolumnen man står i eller de markerade kolumnerna. Utelämnad i gamla skalet. */
  verktyg?: { oppen: boolean; antal: number; kor: () => void }
  stada: { antal: number; oppen: boolean; kor: () => void }
  minne: { oppen: boolean; kor: () => void }
  /** Utelämnad i det nya skalet, där flerfilsjobben väljs i fillistan. */
  fleraFiler?: (x: number, y: number) => void
  sammanfatta: () => void
  /** Kolumnöversikten: alla kolumner med typ, tomma celler och diagram. */
  oversikt?: () => void
  /** Utelämnad när pivoten vilar. */
  pivot?: () => void
}

export function Redigeringsfalt(props: RedigeringsfaltProps) {
  return (
    <div
      class={`redigeringsfalt redigeringsfalt--${props.lage}`}
      role="toolbar"
      aria-label={t('Redigering')}
      aria-orientation={props.lage === 'lodrat' ? 'vertical' : 'horizontal'}
    >
      <div class="redigeringsfalt__grupp">
        <Verktygsknapp
          ikon={<IkonAngra />}
          etikett={t('Ångra')}
          antal={props.angra.antal > 0 ? props.angra.antal : undefined}
          disabled={!props.angra.kan}
          title={t('Ångra (Ctrl+Z)')}
          onClick={props.angra.kor}
        />
        <Verktygsknapp
          ikon={<IkonGorOm />}
          etikett={t('Gör om')}
          disabled={!props.goraOm.kan}
          title={t('Gör om (Ctrl+Y)')}
          onClick={props.goraOm.kor}
        />
      </div>

      <span class="redigeringsfalt__avdelare" aria-hidden="true" />

      <div class="redigeringsfalt__grupp">
        <Verktygsknapp
          ikon={<IkonSortera />}
          etikett={t('Sortera')}
          antal={props.sortera.antal > 0 ? props.sortera.antal : undefined}
          oppen={props.sortera.oppen}
          aktiv={props.sortera.antal > 0}
          title={t('Flernivåsortering med svensk bokstavsordning. Ändrar bara ordningen, aldrig värdena.')}
          onClick={props.sortera.kor}
        />
        <Verktygsknapp
          ikon={<IkonFilter />}
          etikett={t('Filter')}
          antal={props.filter.antal > 0 ? props.filter.antal : undefined}
          oppen={props.filter.oppen}
          aktiv={props.filter.antal > 0}
          title={t('Visa bara de rader som stämmer med dina regler. Raderna finns kvar.')}
          onClick={props.filter.kor}
        />
        <Verktygsknapp
          ikon={<IkonDubbletter />}
          etikett={t('Dubbletter')}
          antal={props.dubbletter.antal ?? undefined}
          oppen={props.dubbletter.oppen}
          prick={props.dubbletter.lika ? tf('{0} kolumner liknar en annan', formatCount(props.dubbletter.lika)) : undefined}
          aktiv={props.dubbletter.antal !== null}
          title={t('Hitta rader som är lika i de kolumner du väljer, och visa dem grupperade.')}
          onClick={props.dubbletter.kor}
        />
        {/*
          Dolda kolumner syns bara när det finns några. En knapp som alltid
          står där säger inget; en som dyker upp när man just dolt en kolumn
          säger var kolumnen tog vägen (Tim, 2026-12-27).
        */}
        {props.dolda && props.dolda.antal > 0 && (
          <Verktygsknapp
            ikon={<IkonDolda />}
            etikett={t('Dolda kolumner')}
            antal={props.dolda.antal}
            meny
            title={t('Kolumnerna du dolt. Visa en i taget eller alla på en gång.')}
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
              props.dolda!.kor(...menyplats(r, props.lage))
            }}
          />
        )}
      </div>

      <span class="redigeringsfalt__avdelare" aria-hidden="true" />

      <div class="redigeringsfalt__grupp">
        {props.verktyg && (
          <Verktygsknapp
            ikon={<IkonVerktyg />}
            etikett={t('Verktyg')}
            antal={props.verktyg.antal >= 2 ? props.verktyg.antal : undefined}
            oppen={props.verktyg.oppen}
            title={t('Verktygen för kolumnen du står i. Markera flera kolumner (skift-klick på rubrikerna) för att slå ihop eller ta bort dem.')}
            onClick={props.verktyg.kor}
          />
        )}
        <Verktygsknapp
          ikon={<IkonStada />}
          etikett={t('Städa')}
          antal={props.stada.antal > 0 ? props.stada.antal : undefined}
          oppen={props.stada.oppen}
          title={t('Trimma blanksteg, ändra skiftläge och städa bort det osynliga i markeringen.')}
          onClick={props.stada.kor}
        />
        <Verktygsknapp
          ikon={<IkonMinne />}
          etikett={t('Minnet')}
          oppen={props.minne.oppen}
          title={t('Rader, kolumner och verktyg du bett verktyget komma ihåg.')}
          onClick={props.minne.kor}
        />
        <Verktygsknapp
          ikon={<IkonSammanfatta />}
          etikett={t('Sammanfatta…')}
          title={t('En rad per grupp: summa Belopp per Ort, antal ordrar per kund. Resultatet blir en ny flik.')}
          onClick={props.sammanfatta}
        />
        {props.oversikt && (
          <Verktygsknapp
            ikon={<IkonOversikt />}
            etikett={t('Översikt')}
            title={t('Alla kolumner på en sida: typ, tomma celler, vanligaste värden och diagram.')}
            onClick={props.oversikt}
          />
        )}
        {props.pivot && (
          <Verktygsknapp
            ikon={<IkonPivot />}
            etikett="Pivot"
            title={t(
              'Dra fält till Filter, Kolumner, Rader och Värden i en egen vy, och se summorna växa fram. Datat rörs inte.',
            )}
            onClick={props.pivot}
          />
        )}
        {props.fleraFiler && (
          <Verktygsknapp
            ikon={<IkonFleraFiler />}
            etikett={t('Flera filer')}
            meny
            title={t('Sätt ihop data ur flera filer — bredvid varandra, ovanpå varandra, eller in i en mall.')}
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
              props.fleraFiler!(...menyplats(r, props.lage))
            }}
          />
        )}
      </div>
    </div>
  )
}

/** Menyn fälls ut under knappen i radläget, till höger om den i spaltläget. */
function menyplats(r: DOMRect, lage: Verktygsfalt): [number, number] {
  return lage === 'lodrat' ? [r.right + 4, r.top] : [r.left, r.bottom + 4]
}

/**
 * En knapp i fältet: ikon, text, och en liten siffra när verktyget är på.
 *
 * Texten är alltid med — se komponentens kommentar. `▾` står i texten på de
 * knappar som öppnar en meny, så att det syns *innan* man klickar att inget
 * händer direkt.
 *
 * Det tillgängliga namnet sätts uttryckligen, som `Sortera (1)` och
 * `Flera filer ▾` — samma namn knapparna hade när de var vanliga textknappar.
 * Pillen med siffran och pilen är bara utseende; utan `aria-label` skulle
 * namnet bli `Sortera1`, och sjuttiosex tester och varje skärmläsare som lärt
 * sig knapparna skulle behöva lära om.
 */
function Verktygsknapp(props: {
  ikon: ComponentChildren
  etikett: string
  antal?: number
  aktiv?: boolean
  /** Panelen bakom knappen står uppe. */
  oppen?: boolean
  /** En liten prick: det finns något att titta på bakom knappen. */
  prick?: string
  meny?: boolean
  disabled?: boolean
  title?: string
  onClick: (e: JSX.TargetedMouseEvent<HTMLButtonElement>) => void
}) {
  const namn =
    props.etikett +
    (props.antal !== undefined ? ` (${formatCount(props.antal)})` : '') +
    (props.meny ? ' ▾' : '')
  return (
    <button
      class={`verktygsknapp${props.aktiv ? ' verktygsknapp--aktiv' : ''}${
        props.oppen ? ' verktygsknapp--oppen' : ''
      }`}
      disabled={props.disabled}
      title={props.title}
      aria-label={namn}
      aria-pressed={props.oppen ?? (props.aktiv === undefined ? undefined : props.aktiv)}
      onClick={props.onClick}
    >
      <span class="verktygsknapp__ikon">{props.ikon}</span>
      <span class="verktygsknapp__text">
        {props.etikett}
        {props.antal !== undefined && (
          <>
            {/* Blanksteget syns inte i en flexbehållare, men det håller
                textinnehållet läsbart: "Ångra 1", inte "Ångra1". */}
            {' '}
            <span class="verktygsknapp__antal">{formatCount(props.antal)}</span>
          </>
        )}
        {props.prick && <span class="verktygsknapp__prick" title={props.prick} />}
        {props.meny && <span class="verktygsknapp__pil" aria-hidden="true"> ▾</span>}
      </span>
    </button>
  )
}
