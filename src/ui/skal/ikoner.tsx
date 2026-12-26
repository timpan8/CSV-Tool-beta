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
