import { useMemo, useState } from 'preact/hooks'
import type { Column, Frame } from '../core/types.js'
import { findColumn, kopieraFrame, visibleColumns } from '../core/frame/frame.js'
import { getCell } from '../core/frame/column.js'
import { formatCount } from '../core/locale/sv.js'
import {
  MATCHNINGSTYPER,
  foreslaPar,
  type Matchningspar,
  type Matchningstyp,
} from '../core/ops/match.js'
import {
  foreslaUppdateringspar,
  planeraUppdatering,
  type Uppdateringspar,
} from '../core/ops/uppdatera.js'
import { activeTabId, closeTab, openFrame, undo, type Tab } from '../state/store.js'
import { stangUppdatera, tillampaUppdatering, uppdateraForval } from '../state/uppdatera.js'
import { Filval } from './Filval.jsx'
import { Notis, Val } from './parts.jsx'
import { Resultatval } from './Resultatval.jsx'
import { celler as cellerText, rader as raderText, t, tf } from './sprak.js'

/**
 * Uppdatera ur fil.
 *
 * En lista man arbetar med, och en nyare lista med aktuella värden för en
 * del av raderna. Verktyget skriver in de nya värdena i de rader som redan
 * finns — matchat på en nyckel — och rör ingenting annat. Sammanslagningen
 * hade gett en ny fil med en kolumn till; jämförelsen hade visat skillnaden
 * men inte rättat den. Här är svaret själva rättningen, och den visas cell
 * för cell innan den görs.
 *
 * Tre saker får aldrig ske i tysthet: att en tom cell i uppdateringen tömmer
 * ett värde (av som förval), att en rad i uppdateringen inte hittar sin rad
 * (räknas och visas, kan läggas till sist), och att en rad matchar flera
 * (den första tas, och det står).
 */

/** Palettfärgen på ändrade celler: gul, "titta på det här". */
const ANDRINGSFARG = 4

/** Så många ändringar listan visar. */
const LISTRADER = 40

type Restval = 'hoppa' | 'laggTill'

/** Nyckeltyper som läser en kolumn på varje sida. De andra hör hemma i Hämta kolumner. */
const NYCKELTYPER = MATCHNINGSTYPER.filter((m) => !m.tvaHoger)

export function Uppdatera(props: {
  flikar: { id: string; frame: Frame; tab: Tab }[]
  aktivId: string | null
  onKlar: (text: string, angra: (() => void) | null) => void
}) {
  const flikar = props.flikar
  const [forval] = useState(() => {
    const f = uppdateraForval.value
    uppdateraForval.value = null
    return f
  })
  const [stommeId, setStommeId] = useState(() => forval?.stomme ?? props.aktivId ?? flikar[0]?.id ?? '')
  const [kallaId, setKallaId] = useState(
    () => forval?.kalla ?? flikar.find((f) => f.id !== (forval?.stomme ?? props.aktivId ?? flikar[0]?.id))?.id ?? '',
  )
  const stommeFlik = flikar.find((f) => f.id === stommeId) ?? null
  const kallaFlik = flikar.find((f) => f.id === kallaId) ?? null
  const stomme = stommeFlik?.frame ?? null
  const kalla = kallaFlik?.frame ?? null
  const rev = (stommeFlik?.tab.dataRevision ?? 0) + (kallaFlik?.tab.dataRevision ?? 0)

  // Nyckeln: förslaget tills man rör den, som i Hämta kolumner.
  const [egenNyckel, setEgenNyckel] = useState<Matchningspar[] | null>(null)
  const forslag = useMemo(
    () => (stomme && kalla && stomme !== kalla ? foreslaPar(stomme, kalla) : null),
    [stomme, kalla, rev],
  )
  const nyckel = egenNyckel ?? forslag?.par ?? []

  // Kolumnerna som uppdateras: förslaget tills man rör dem.
  const [egnaPar, setEgnaPar] = useState<Uppdateringspar[] | null>(null)
  const foreslagnaPar = useMemo(
    () => (stomme && kalla ? foreslaUppdateringspar(stomme, kalla, nyckel) : []),
    [stomme, kalla, nyckel, rev],
  )
  const par = egnaPar ?? foreslagnaPar

  const [skrivTomma, setSkrivTomma] = useState(false)
  const [farga, setFarga] = useState(true)
  const [rest, setRest] = useState<Restval>('hoppa')
  const [nyFil, setNyFil] = useState(true)

  const plan = useMemo(
    () => (stomme && kalla ? planeraUppdatering(stomme, kalla, nyckel, par, { skrivTomma }) : null),
    [stomme, kalla, nyckel, par, skrivTomma, rev],
  )

  if (flikar.length < 2 || !stomme || !kalla || !stommeFlik || !kallaFlik) {
    return (
      <div class="jamfor jamfor--tomt">
        <div class="jamfor__topp">
          <h2>{t('Uppdatera ur fil')}</h2>
        </div>
        <div class="jamfor__tomtkropp">
          <p class="tomt__rubrik">{t('Öppna två filer först')}</p>
          <p class="tomt__underrubrik">
            {t('Den ena är listan du arbetar med, den andra har de nya värdena.')}
          </p>
        </div>
        <div class="jamfor__fot">
          <span class="jamfor__fot__text" />
          <button class="knapp" onClick={stangUppdatera}>
            {t('Avbryt')}
          </button>
        </div>
      </div>
    )
  }

  const stommeKolumner = visibleColumns(stomme)
  const kallaKolumner = visibleColumns(kalla)
  const m = plan?.matchning ?? null
  const nyaRader = plan?.nyaRader ?? []
  const laggerTill = rest === 'laggTill' && nyaRader.length > 0
  const kanKora = plan !== null && nyckel.length > 0 && (plan.andradeCeller > 0 || laggerTill)

  const byt = () => {
    setStommeId(kallaId)
    setKallaId(stommeId)
    setEgenNyckel(null)
    setEgnaPar(null)
  }

  const andraNyckel = (i: number, andring: Partial<Matchningspar>) => {
    const ny = nyckel.map((p, j) => (j === i ? { ...p, ...andring } : p))
    setEgenNyckel(ny)
    setEgnaPar(null)
  }
  const laggNyckel = () => {
    const v = stommeKolumner.find((c) => !nyckel.some((p) => p.vansterColId === c.id)) ?? stommeKolumner[0]
    const h = kallaKolumner.find((c) => !nyckel.some((p) => p.hogerColId === c.id)) ?? kallaKolumner[0]
    if (!v || !h) return
    setEgenNyckel([...nyckel, { vansterColId: v.id, hogerColId: h.id, typ: 'oberoende' }])
  }
  const taBortNyckel = (i: number) => setEgenNyckel(nyckel.filter((_, j) => j !== i))

  const andraPar = (i: number, andring: Partial<Uppdateringspar>) =>
    setEgnaPar(par.map((p, j) => (j === i ? { ...p, ...andring } : p)))
  const laggPar = () => {
    const mal =
      stommeKolumner.find(
        (c) => !par.some((p) => p.malColId === c.id) && !nyckel.some((p) => p.vansterColId === c.id),
      ) ?? stommeKolumner[0]
    const k = kallaKolumner.find((c) => !nyckel.some((p) => p.hogerColId === c.id)) ?? kallaKolumner[0]
    if (!mal || !k) return
    setEgnaPar([...par, { malColId: mal.id, kallColId: k.id }])
  }
  const taBortPar = (i: number) => setEgnaPar(par.filter((_, j) => j !== i))

  const kor = () => {
    if (!plan || !kanKora) return
    const malTab = nyFil
      ? openFrame(kopieraFrame(stomme, tf('{0} – uppdaterad', stomme.name)))
      : stommeFlik.tab
    const svar = tillampaUppdatering(
      malTab,
      plan,
      { farg: farga ? ANDRINGSFARG : null, nyaRader: laggerTill ? { kalla, nyckel } : null },
      kalla.name,
    )
    activeTabId.value = malTab.id
    stangUppdatera()
    const text =
      svar.rader > 0
        ? tf('Uppdaterade {0} i {1} och lade till {2} ur {3}.', cellerText(svar.celler), raderText(plan.andradeRader), raderText(svar.rader), kalla.name)
        : tf('Uppdaterade {0} i {1} ur {2}.', cellerText(svar.celler), raderText(plan.andradeRader), kalla.name)
    props.onKlar(text, () => {
      undo(malTab)
      if (nyFil) closeTab(malTab.id)
    })
  }

  const nyckelnamn = (rad: number) =>
    nyckel
      .map((p) => findColumn(stomme, p.vansterColId))
      .filter((c): c is Column => c !== undefined)
      .map((c) => getCell(c, rad))
      .join(' · ')

  const andringar = plan
    ? plan.kolumner.flatMap((k) => k.celler.map((c) => ({ kolumn: k.mal.name, ...c })))
    : []
  andringar.sort((a, b) => a.rad - b.rad)

  return (
    <div class="jamfor uppdatera">
      <div class="jamfor__topp jamfor__topp--mening">
        <h2>{t('Uppdatera ur fil')}</h2>
        <div class="mening">
          <Filval
            flikar={flikar}
            valt={stommeId}
            etikett={t('Listan som uppdateras')}
            farg={1}
            onValj={(v) => {
              setStommeId(v)
              setEgenNyckel(null)
              setEgnaPar(null)
            }}
          />
          <span class="mening__ord">{t('uppdateras ur')}</span>
          <Filval
            flikar={flikar}
            valt={kallaId}
            etikett={t('Filen med de nya värdena')}
            farg={2}
            onValj={(v) => {
              setKallaId(v)
              setEgenNyckel(null)
              setEgnaPar(null)
            }}
          />
          <button class="knapp knapp--tyst knapp--rund" title={t('Byt håll: listan blir uppdateringen.')} aria-label={t('Byt håll')} onClick={byt}>
            ⇄
          </button>
        </div>
      </div>

      <div class="jamfor__installningar">
        <div class="falt">
          <span class="falt__etikett">{t('Rader hör ihop när de stämmer i')}</span>
          {nyckel.map((p, i) => (
            <div class="jamfor__par" key={i}>
              <div class="regel">
                <span class="parbricka kolkarta__fil-1" title={stomme.name}>
                  <select
                    class="nivarad__kolumn parbricka__val"
                    aria-label={tf('Nyckel i listan, par {0}', i + 1)}
                    value={p.vansterColId}
                    onChange={(e) => andraNyckel(i, { vansterColId: (e.currentTarget as HTMLSelectElement).value })}
                  >
                    {stommeKolumner.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </span>
                <span class="parpil" aria-hidden="true">
                  =
                </span>
                <span class="parbricka kolkarta__fil-2" title={kalla.name}>
                  <select
                    class="nivarad__kolumn parbricka__val"
                    aria-label={tf('Nyckel i uppdateringen, par {0}', i + 1)}
                    value={p.hogerColId}
                    onChange={(e) => andraNyckel(i, { hogerColId: (e.currentTarget as HTMLSelectElement).value })}
                  >
                    {kallaKolumner.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </span>
                <select
                  class="nivarad__kolumn"
                  aria-label={tf('Jämförelse i par {0}', i + 1)}
                  value={p.typ}
                  onChange={(e) => andraNyckel(i, { typ: (e.currentTarget as HTMLSelectElement).value as Matchningstyp })}
                >
                  {NYCKELTYPER.map((typ) => (
                    <option key={typ.typ} value={typ.typ}>
                      {t(typ.etikett)}
                    </option>
                  ))}
                </select>
                {nyckel.length > 1 && (
                  <button class="kolrad__oga" aria-label={t('Ta bort kolumnparet')} onClick={() => taBortNyckel(i)}>
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
          {nyckel.length === 0 && (
            <p class="verktyg__sammanfattning">{t('Ingen nyckel vald. Lägg till ett kolumnpar som pekar ut samma rad i båda filerna.')}</p>
          )}
          <div class="faltrad">
            <button class="knapp" onClick={laggNyckel}>
              {t('＋ Lägg till ett par till')}
            </button>
          </div>
          {m && nyckel.length > 0 && (
            <p class="verktyg__sammanfattning uppdatera__tal">
              <b>{formatCount(m.vansterMatchade)}</b> {tf('av {0} rader i listan hittar sin rad', formatCount(stomme.rowCount))}
              {' · '}
              <b>{formatCount(m.vansterUtan.length)}</b> {t('saknas i uppdateringen och rörs inte')}
              {' · '}
              <b>{formatCount(nyaRader.length)}</b> {t('finns bara i uppdateringen')}
              {m.vansterFlera > 0 && (
                <>
                  {' · '}
                  <b>{formatCount(m.vansterFlera)}</b> {t('matchar flera, den första tas')}
                </>
              )}
              {plan && plan.tommaNycklar > 0 && (
                <>
                  {' · '}
                  <b>{formatCount(plan.tommaNycklar)}</b> {t('med tom nyckel matchar aldrig')}
                </>
              )}
            </p>
          )}
        </div>

        <div class="falt">
          <span class="falt__etikett">{t('Kolumner som uppdateras')}</span>
          {par.map((p, i) => {
            const k = plan?.kolumner.find((x) => x.par === p)
            return (
              <div class="jamfor__par" key={i}>
                <div class="regel">
                  <span class="parbricka kolkarta__fil-1" title={stomme.name}>
                    <select
                      class="nivarad__kolumn parbricka__val"
                      aria-label={tf('Kolumn som skrivs, par {0}', i + 1)}
                      value={p.malColId}
                      onChange={(e) => andraPar(i, { malColId: (e.currentTarget as HTMLSelectElement).value })}
                    >
                      {stommeKolumner.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </span>
                  <span class="parpil" aria-hidden="true">
                    ←
                  </span>
                  <span class="parbricka kolkarta__fil-2" title={kalla.name}>
                    <select
                      class="nivarad__kolumn parbricka__val"
                      aria-label={tf('Kolumn som värdet hämtas ur, par {0}', i + 1)}
                      value={p.kallColId}
                      onChange={(e) => andraPar(i, { kallColId: (e.currentTarget as HTMLSelectElement).value })}
                    >
                      {kallaKolumner.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </span>
                  {k && (
                    <span class="uppdatera__parantal">
                      <b>{formatCount(k.celler.length)}</b> {t('ändras')}
                      {' · '}
                      {formatCount(k.lika)} {t('redan lika')}
                      {k.hoppadeTomma > 0 && (
                        <>
                          {' · '}
                          {formatCount(k.hoppadeTomma)} {t('tomma hoppas över')}
                        </>
                      )}
                    </span>
                  )}
                  <button class="kolrad__oga" aria-label={t('Ta bort kolumnparet')} onClick={() => taBortPar(i)}>
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
          {par.length === 0 && (
            <p class="verktyg__sammanfattning">{t('Ingen kolumn vald. Välj vilken kolumn i listan som ska få värden ur uppdateringen.')}</p>
          )}
          <div class="faltrad">
            <button class="knapp" onClick={laggPar}>
              {t('＋ Lägg till kolumn')}
            </button>
          </div>
        </div>

        <div class="falt">
          <span class="falt__etikett">{t('Regler')}</span>
          <label class="kryss">
            <input type="checkbox" checked={skrivTomma} onChange={(e) => setSkrivTomma((e.currentTarget as HTMLInputElement).checked)} />
            {t('Ett tomt värde i uppdateringen tömmer cellen')}
          </label>
          <label class="kryss">
            <input type="checkbox" checked={farga} onChange={(e) => setFarga((e.currentTarget as HTMLInputElement).checked)} />
            {t('Färga de ändrade cellerna gula')}
          </label>
          <p class="verktyg__sammanfattning">
            {t('Utan krysset lämnas cellen som den är när uppdateringen är tom: en tom cell i en export betyder oftare okänt än raderat.')}
          </p>
        </div>

        <div class="falt">
          <span class="falt__etikett">{tf('Rader som bara finns i uppdateringen ({0})', formatCount(nyaRader.length))}</span>
          <Val<Restval>
            varden={[
              { varde: 'hoppa', etikett: 'Hoppa över' },
              { varde: 'laggTill', etikett: 'Lägg till sist i listan' },
            ]}
            valt={rest}
            etikett={t('Rader som bara finns i uppdateringen')}
            onValj={setRest}
          />
          <p class="verktyg__sammanfattning">
            {t(
              rest === 'hoppa'
                ? 'De rörs inte. Vill du se dem efteråt: Hämta kolumner med "alla rader ur båda filerna".'
                : 'De läggs till sist med nyckeln och de uppdaterade kolumnerna ifyllda; resten lämnas tomt.',
            )}
          </p>
        </div>
      </div>

      <div class="jamfor__rutor uppdatera__rutor">
        <div class="ruta uppdatera__andringar">
          <div class="ruta__rubrik">
            <h3>{t('Ändringarna')}</h3>
            <span class="ruta__antal">
              {plan ? tf('{0} i {1}', cellerText(plan.andradeCeller), raderText(plan.andradeRader)) : ''}
            </span>
          </div>
          {andringar.length === 0 ? (
            <Notis ton="info">
              {nyckel.length === 0
                ? t('Välj en nyckel först.')
                : par.length === 0
                  ? t('Välj vilka kolumner som ska uppdateras.')
                  : t('Ingenting skiljer sig: listan har redan de värden uppdateringen har.')}
            </Notis>
          ) : (
            <table class="fortab uppdatera__tabell">
              <thead>
                <tr>
                  <th>{t('Rad')}</th>
                  <th>{t('Nyckel')}</th>
                  <th>{t('Kolumn')}</th>
                  <th>{t('Värde nu')}</th>
                  <th>{t('Nytt värde')}</th>
                </tr>
              </thead>
              <tbody>
                {andringar.slice(0, LISTRADER).map((a, i) => (
                  <tr key={i}>
                    <td class="uppdatera__radnr">{a.rad + 1}</td>
                    <td>{nyckelnamn(a.rad)}</td>
                    <td>{a.kolumn}</td>
                    <td class="uppdatera__fore">{a.fore === '' ? t('tomt') : a.fore}</td>
                    <td class="uppdatera__efter">{a.efter === '' ? t('tomt') : a.efter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {andringar.length > LISTRADER && (
            <p class="verktyg__sammanfattning">{tf('…och {0} till.', formatCount(andringar.length - LISTRADER))}</p>
          )}
        </div>
      </div>

      <div class="jamfor__fot">
        <Resultatval
          nyFil={nyFil}
          onVal={setNyFil}
          samma={tf('I {0}', stomme.name)}
          text={
            nyFil
              ? tf('Ändringarna skrivs i en kopia av {0}. Filerna rörs inte.', stomme.name)
              : tf('Ingenting ändras förrän du trycker Uppdatera. Ändringarna skrivs i {0}, och Ctrl+Z tar tillbaka allihop.', stomme.name)
          }
        />
        <button class="knapp" onClick={stangUppdatera}>
          {t('Avbryt')}
        </button>
        <button
          class="knapp knapp--primar"
          disabled={!kanKora}
          title={!kanKora ? t('Välj en nyckel och minst en kolumn som ger en ändring.') : undefined}
          onClick={kor}
        >
          {plan && laggerTill
            ? tf('Uppdatera {0} och lägg till {1}', cellerText(plan.andradeCeller), raderText(nyaRader.length))
            : tf('Uppdatera {0}', cellerText(plan?.andradeCeller ?? 0))}
        </button>
      </div>
    </div>
  )
}
