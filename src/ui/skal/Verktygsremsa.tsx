import { useMemo } from 'preact/hooks'
import type { Column, Frame } from '../../core/types.js'
import { visibleColumns } from '../../core/frame/frame.js'
import { innehallsprofil } from '../../core/frame/innehall.js'
import { formatCount } from '../../core/locale/sv.js'
import { STADNINGAR } from '../../core/ops/clean.js'
import { TOMT_FILTER, aktivaRegler } from '../../core/ops/filter.js'
import type { Tab } from '../../state/store.js'
import { oppnaVy } from '../../state/vylage.js'
import { celler, t, tf } from '../sprak.js'
import { ordnaVerktyg } from '../verktyg.jsx'
import type { Handlingar } from './handlingar.js'
import { Ikon } from './ikoner.jsx'
import type { SkalLage, Tabellverktyg } from './lage.js'
import { SAKRA, raknaStadning } from './Verktygshub.jsx'

/**
 * Verktygsremsan: en rad kort ovanför tabellen, alltid synlig när en fil är
 * öppen.
 *
 * Varje kort har en bild av vad verktyget gör med tabellen, sitt namn och
 * sitt läge just nu — *12 celler* att städa, *2 nivåer* sortering, *1 regel*
 * i filtret. Kortet för kolumnen byter med den kolumn man står i och säger
 * vilket verktyg innehållet talar för. Ett klick öppnar panelen till höger;
 * ett klick till stänger den.
 */
export function Verktygsremsa({
  tab,
  frame,
  rev,
  aktivKolumn,
  tabellverktyg,
  verktyg,
  vaxlaTabellverktyg,
  setSammanfatta,
}: Pick<SkalLage, 'rev' | 'tabellverktyg' | 'verktyg' | 'setSammanfatta'> &
  Pick<Handlingar, 'vaxlaTabellverktyg'> & { tab: Tab; frame: Frame; aktivKolumn: Column | null }) {
  const synliga = useMemo(() => visibleColumns(frame), [frame, rev])

  // Städ-siffran: de tre säkra städningarna över hela filen. Null när filen
  // är för stor för att räkna i förväg.
  const smuts = useMemo(() => {
    let n = 0
    for (const s of STADNINGAR) {
      if (!SAKRA.has(s.id)) continue
      const d = raknaStadning(frame, synliga, s)
      if (d === null) return null
      n += d
    }
    return n
  }, [frame, rev, synliga])

  const nivaer = tab.viewSpec.sortering?.length ?? 0
  const regler = aktivaRegler(frame, tab.viewSpec.filter ?? TOMT_FILTER).length
  const forslag = useMemo(
    () => (aktivKolumn ? ordnaVerktyg(innehallsprofil(aktivKolumn)).passande[0] : undefined),
    [aktivKolumn, rev],
  )

  const kort: {
    id: Tabellverktyg | 'gruppera' | 'oversikt'
    namn: string
    lage: string
    monster: string
    aktiv: boolean
    varnar?: boolean
    kor: () => void
  }[] = [
    {
      id: 'stada',
      namn: t('Städa'),
      lage: smuts === null ? t('mellanslag, osynliga tecken') : smuts === 0 ? t('rent') : tf('{0} att städa', celler(smuts)),
      monster: smuts ? 'bobb bbbo bbbb' : 'bbbb bbbb bbbb',
      aktiv: tabellverktyg === 'stada',
      varnar: !!smuts,
      kor: () => vaxlaTabellverktyg('stada'),
    },
    {
      id: 'sortera',
      namn: t('Sortera'),
      lage: nivaer === 0 ? t('filens ordning') : nivaer === 1 ? t('1 nivå') : tf('{0} nivåer', formatCount(nivaer)),
      monster: 'bbbb bbb_ bb__',
      aktiv: tabellverktyg === 'sortera',
      kor: () => vaxlaTabellverktyg('sortera'),
    },
    {
      id: 'filter',
      namn: t('Filter'),
      lage:
        regler === 0
          ? t('alla rader')
          : tf('{0} av {1} rader', formatCount(frame.view.length), formatCount(frame.rowCount)),
      monster: 'bbbb tttt bbbb',
      aktiv: tabellverktyg === 'filter',
      kor: () => vaxlaTabellverktyg('filter'),
    },
    {
      id: 'dubbletter',
      namn: t('Dubbletter'),
      lage: tab.viewSpec.dubbletter ? t('visas') : t('hitta lika rader'),
      monster: 'oooo bbbb oooo',
      aktiv: tabellverktyg === 'dubbletter',
      kor: () => vaxlaTabellverktyg('dubbletter'),
    },
    {
      id: 'gruppera',
      namn: t('Gruppera'),
      lage: t('en rad per grupp'),
      monster: 'bbbb bbbb gggg',
      aktiv: false,
      kor: () => setSammanfatta({ startkolumn: aktivKolumn?.id ?? null }),
    },
    {
      id: 'kolumnverktyg',
      namn: aktivKolumn ? aktivKolumn.name : t('Kolumnen'),
      lage: forslag ? tf('förslag: {0}', t(forslag.post.etikett).replace(/…$/, '')) : t('datum, tal, dela, ersätt …'),
      monster: 'sgss sgss sgss',
      aktiv: tabellverktyg === 'kolumnverktyg' || verktyg !== null,
      kor: () => vaxlaTabellverktyg('kolumnverktyg'),
    },
    {
      id: 'oversikt',
      namn: t('Översikt'),
      lage: t('vad är det här för fil?'),
      monster: 'gggg ssss ssss',
      aktiv: false,
      kor: () => oppnaVy({ typ: 'oversikt' }),
    },
  ]

  return (
    <div class="remsa" role="toolbar" aria-label={t('Verktyg')}>
      {kort.map((k) => (
        <button
          key={k.id}
          class={`remsa__kort${k.aktiv ? ' remsa__kort--aktiv' : ''}${k.varnar ? ' remsa__kort--varnar' : ''}`}
          aria-pressed={k.aktiv}
          onClick={k.kor}
        >
          <Ikon monster={k.monster} storlek={26} />
          <span class="remsa__text">
            <b>{k.namn}</b>
            <span>{k.lage}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
