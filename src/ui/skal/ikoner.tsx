/**
 * Små bilder av en tabell, 4×3 rutor, som ikoner på korten.
 *
 * Mönstret är en sträng med en bokstav per ruta, radvis, med valfria
 * mellanslag: `b` blå, `g` grön, `o` orange, `s` svag, `t` tom (streckad),
 * `_` ingen ruta. Samma bilder på jobbkorten och i verktygsremsan, så att
 * ett verktyg ser ut som det som händer med tabellen, inte som en symbol
 * man måste lära sig.
 */
export function Ikon(props: { monster: string; storlek?: number }) {
  const celler = props.monster.replace(/\s+/g, '').split('')
  const s = props.storlek ?? 34
  return (
    <svg
      class="jobbkort__bild"
      viewBox="0 0 46 34"
      width={Math.round((46 / 34) * s)}
      height={s}
      aria-hidden="true"
    >
      {celler.map((f, i) =>
        f === '_' ? null : (
          <rect
            key={i}
            x={(i % 4) * 12}
            y={Math.floor(i / 4) * 12}
            width="10"
            height="10"
            rx="2"
            class={`jobbkort__cell jobbkort__cell--${f === 't' ? 'tom' : f}`}
          />
        ),
      )}
    </svg>
  )
}

/**
 * Symboler för kolumnverktygen.
 *
 * Här duger inte tabellbilderna: de verktygen ändrar *innehållet* i en
 * kolumn, inte tabellens form, så en bild av rutor säger ingenting. I
 * stället ett tecken man känner igen: kalender, 123, lur, @, Σ. Samma
 * blå platta bakom alla, så att raden ser enhetlig ut. Undantaget är de
 * två Dela-verktygen, se nedan.
 */
export function Verktygsikon(props: { namn: string; storlek?: number }) {
  const s = props.storlek ?? 34
  // De två Dela-verktygen ändrar tabellens form, och där säger tabellbilden
  // mer än ett tecken: man ser kolumnerna respektive raderna läggas till.
  if (props.namn === 'dela') return <Ikon monster="bgg_ bgg_ bgg_" storlek={Math.round(s * 0.8)} />
  if (props.namn === 'tillrader') return <Ikon monster="bbbb gggg gggg" storlek={Math.round(s * 0.8)} />
  if (props.namn === 'slaihop-kolumner') return <Ikon monster="bbg_ bbg_ bbg_" storlek={Math.round(s * 0.8)} />
  const text = (t: string, storlek = 11) => (
    <text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size={storlek} font-weight="700">
      {t}
    </text>
  )
  let inre
  switch (props.namn) {
    case 'datum':
      inre = (
        <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <rect x="4" y="6" width="16" height="14" rx="2" />
          <path d="M4 10h16M8 4v4M16 4v4" />
          <path d="M8 14h3M13 14h3M8 17h3" stroke-width="2.2" />
        </g>
      )
      break
    case 'tal':
      inre = text('123', 10)
      break
    case 'telefon':
      inre = (
        <path
          fill="currentColor"
          d="M7.2 3.5c.6-.3 1.3 0 1.6.6l1.6 3.1c.3.6.1 1.3-.4 1.7l-1.4 1.1c1 2.1 2.7 3.8 4.8 4.8l1.1-1.4c.4-.5 1.1-.7 1.7-.4l3.1 1.6c.6.3.9 1 .6 1.6l-.9 2.1c-.3.7-1 1.1-1.8 1-7-.8-12.6-6.4-13.4-13.4-.1-.8.3-1.5 1-1.8z"
        />
      )
      break
    case 'epost':
      inre = text('@', 15)
      break
    case 'dela':
      inre = (
        <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <rect x="3.5" y="6" width="7" height="12" rx="1.5" />
          <rect x="13.5" y="6" width="7" height="12" rx="1.5" />
          <path d="M12 3.5v17" stroke-dasharray="2 2" />
        </g>
      )
      break
    case 'tillrader':
      inre = (
        <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </g>
      )
      break
    case 'slaihop':
      inre = text('{ }', 11)
      break
    case 'rakna':
      inre = text('Σ', 15)
      break
    case 'ersatt':
      inre = text('a→b', 9)
      break
    default:
      inre = text('?', 13)
  }
  return (
    <svg class="verktygsikon" viewBox="0 0 24 24" width={s} height={s} aria-hidden="true">
      <rect x="0" y="0" width="24" height="24" rx="6" class="verktygsikon__platta" />
      <g class="verktygsikon__tecken">{inre}</g>
    </svg>
  )
}

/**
 * En liten platta med ett tecken, för kort där verktyget är ett begrepp
 * snarare än en form: ”AB” för versaler, ”¶” för osynliga tecken.
 */
export function Teckenikon(props: { tecken: string; storlek?: number; textstorlek?: number; fylld?: boolean }) {
  const s = props.storlek ?? 30
  return (
    <svg
      class={`verktygsikon${props.fylld ? ' verktygsikon--fylld' : ''}`}
      viewBox="0 0 24 24"
      width={s}
      height={s}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="24" height="24" rx="6" class="verktygsikon__platta" />
      <g class="verktygsikon__tecken">
        <text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size={props.textstorlek ?? 10} font-weight="700">
          {props.tecken}
        </text>
      </g>
    </svg>
  )
}
