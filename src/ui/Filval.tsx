import type { Frame } from '../core/types.js'
import { formatCount } from '../core/locale/sv.js'

/**
 * En rullgardin med de öppna filerna, för meningarna överst i flerfilsvyerna.
 *
 * Filerna stod förut som en rad knappar per sida — med tre filer blev det
 * två rader knappar som upprepade fillistan till vänster. En rullgardin tar
 * ett ord i en mening: *03-ad-export får uppgifter ur 06-hr-personal*.
 */
export function Filval(props: {
  flikar: readonly { id: string; frame: Frame }[]
  valt: string | null
  onValj: (id: string) => void
  etikett: string
  /** Filens färg (1 = vänster/stomme, 2 = höger/källa), samma som brickorna i vyn. */
  farg?: 1 | 2
}) {
  return (
    <select
      class={`filval${props.farg ? ` filval--farg kolkarta__fil-${props.farg}` : ''}`}
      aria-label={props.etikett}
      value={props.valt ?? ''}
      onChange={(e) => props.onValj((e.currentTarget as HTMLSelectElement).value)}
    >
      {props.flikar.map((f) => (
        <option key={f.id} value={f.id}>
          {f.frame.name} ({formatCount(f.frame.rowCount)})
        </option>
      ))}
    </select>
  )
}
