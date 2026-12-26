import { useEffect, useRef, useState } from 'preact/hooks'
import type { Frame } from '../../core/types.js'
import { formatCount } from '../../core/locale/sv.js'
import {
  glomMinnet,
  laggTillKolumnminne,
  laggTillMinne,
  laggTillRadminnen,
  minneslage,
  minnesfilstext,
  minnesforslag,
  minnestraffFor,
  minnet,
  sattMinneslage,
  taBortKolumnminne,
  taBortRadminne,
  tolkaMinnesfil,
  type Minnesforslag,
} from '../../state/minne.js'
import { notify } from '../../state/store.js'
import { Notis, Val } from '../parts.jsx'
import { rader as raderText, t, tf } from '../sprak.js'
import { Verktygsyta } from '../yta/Verktygsyta.jsx'

/*
 * Minnets panel till höger. Tre ansikten, i samma ruta:
 *
 * 1. Frågan, första gången: *Vill du att CSV-verkstan kommer ihåg sådant
 *    här?* Slå på, inte nu, fråga inte igen.
 * 2. Förslaget: raden som just togs bort, med en kryssruta per värde.
 * 3. Översikten: allt som ligger i Minnet, med spara till fil och läs in.
 *
 * Det är samma panel som Städa och Dubbletter använder, så den tar ingen
 * egen plats och försvinner när man stänger den.
 */
export function Minnespanel({ frame, rev, onStang }: { frame: Frame | null; rev: number; onStang: () => void }) {
  const lage = minneslage.value
  const forslag = minnesforslag.value

  const klar = () => {
    minnesforslag.value = null
    onStang()
  }

  if (lage !== 'pa' && forslag) return <Fraga forslag={forslag} onStang={klar} />
  if (forslag?.typ === 'rader') return <KomIhagRader forslag={forslag} onStang={klar} />
  return <Oversikt frame={frame} rev={rev} onStang={klar} />
}

/* ---------- Frågan ---------- */

function Fraga({ forslag, onStang }: { forslag: Minnesforslag; onStang: () => void }) {
  const slaPa = () => {
    sattMinneslage('pa')
    if (forslag.typ === 'kolumn') {
      laggTillKolumnminne(forslag.namn)
      notify(tf('Kolumnen ”{0}” ligger nu i Minnet.', forslag.namn))
      onStang()
    }
    // Rader: panelen ritas om som förslaget, nu när Minnet är på.
  }
  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={t('Kom ihåg sådant här?')}
      onStang={onStang}
      fot={{
        primar: { etikett: t('Slå på Minnet'), kor: slaPa },
        sekundar: { etikett: t('Inte nu'), kor: onStang },
        extra: [
          {
            etikett: t('Fråga inte igen'),
            kor: () => {
              sattMinneslage('aldrig')
              onStang()
            },
          },
        ],
      }}
    >
      <p class="minne__text">
        {forslag.typ === 'kolumn'
          ? tf('Med Minnet på kan CSV-verkstan komma ihåg att kolumnen ”{0}” ska bort, och föreslå det under Städa nästa gång en fil har den.', forslag.namn)
          : t('Med Minnet på kan CSV-verkstan komma ihåg raderna du tar bort, känna igen dem i nästa fil och föreslå dem under Städa.')}
      </p>
      <p class="minne__text">
        {t('Minnet gör aldrig något självt. Det lär sig bara när du trycker Kom ihåg?, och det som matchar visas i Städa där du väljer.')}
      </p>
    </Verktygsyta>
  )
}

/* ---------- Förslaget: rader ---------- */

function KomIhagRader({ forslag, onStang }: { forslag: Extract<Minnesforslag, { typ: 'rader' }>; onStang: () => void }) {
  const [valda, setValda] = useState<Set<string>>(() => new Set())
  const flera = forslag.rader.length > 1

  const vaxla = (namn: string) =>
    setValda((v) => {
      const ny = new Set(v)
      if (ny.has(namn)) ny.delete(namn)
      else ny.add(namn)
      return ny
    })

  const lagg = () => {
    const n = laggTillRadminnen(
      forslag.rader.map((rad) => forslag.kolumner.filter((k) => valda.has(k)).map((namn) => ({ namn, varde: rad[namn] ?? '' }))),
    )
    notify(n === 0 ? t('Det låg redan i Minnet.') : tf('{0} ligger nu i Minnet.', raderText(n)))
    onStang()
  }

  // Värdena per kolumn: ett, eller de första tre när flera rader togs bort.
  const varden = (namn: string) => {
    const unika = [...new Set(forslag.rader.map((r) => r[namn] ?? '').filter((v) => v.trim() !== ''))]
    if (unika.length === 0) return null
    const visade = unika.slice(0, 3).join(' · ')
    return unika.length > 3 ? `${visade} · +${formatCount(unika.length - 3)}` : visade
  }

  return (
    <Verktygsyta
      yta="panel"
      titel={flera ? tf('Kom ihåg {0}', raderText(forslag.rader.length)) : t('Kom ihåg raden')}
      underrubrik={t('Vilka värden känner igen den i andra filer?')}
      onStang={onStang}
      fot={{
        primar: {
          etikett: t('Lägg i Minnet'),
          kan: valda.size > 0,
          titel: valda.size === 0 ? t('Kryssa i minst ett värde.') : undefined,
          kor: lagg,
        },
      }}
    >
      <div class="minne__varden">
        {forslag.kolumner.map((namn) => {
          const v = varden(namn)
          const pa = valda.has(namn)
          return (
            <button
              key={namn}
              class={`stadkort minnesval${pa ? ' stadkort--pa' : ''}${v === null ? ' stadkort--rent' : ''}`}
              role="checkbox"
              aria-checked={pa}
              disabled={v === null}
              onClick={() => vaxla(namn)}
            >
              <span class={`minnesval__ruta${pa ? ' minnesval__ruta--pa' : ''}`} aria-hidden="true">
                {pa ? '✓' : ''}
              </span>
              <span class="stadkort__text">
                <b>{namn}</b>
                <span class="minnesval__varde">{v ?? t('tomt')}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p class="minne__text">
        {t('Raden räknas som samma när något av de ikryssade värdena stämmer. Skiftläge och blanksteg spelar ingen roll.')}
      </p>
    </Verktygsyta>
  )
}

/* ---------- Översikten ---------- */

const LAGEN = [
  { varde: 'pa', etikett: 'På' },
  { varde: 'av', etikett: 'Av' },
] as const

function Oversikt({ frame, rev, onStang }: { frame: Frame | null; rev: number; onStang: () => void }) {
  const m = minnet.value
  const lage = minneslage.value
  const filinput = useRef<HTMLInputElement>(null)
  const [fel, setFel] = useState<string | null>(null)
  const traff = frame && lage === 'pa' ? minnestraffFor(frame, rev) : null
  const tomt = m.rader.length === 0 && m.kolumner.length === 0

  // Panelen öppnad utan förslag: då är det översikten man vill ha, även om
  // ett gammalt förslag låg kvar.
  useEffect(() => {
    minnesforslag.value = null
  }, [])

  const laddaNer = () => {
    const blob = new Blob([minnesfilstext()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'csv-verkstan-minne.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const lasFil = async (fil: File) => {
    const last = tolkaMinnesfil(await fil.text())
    if (last === null) {
      setFel(tf('{0} ser inte ut som en minnesfil.', fil.name))
      return
    }
    setFel(null)
    const n = laggTillMinne(last)
    notify(tf('Lästes in: {0} rader och {1} kolumner var nya.', formatCount(n.rader), formatCount(n.kolumner)))
  }

  return (
    <Verktygsyta
      yta="panel"
      titel={t('Minnet')}
      underrubrik={
        tomt
          ? t('Tomt än så länge.')
          : tf('{0} rader och {1} kolumner.', formatCount(m.rader.length), formatCount(m.kolumner.length))
      }
      onStang={onStang}
      fot={{
        extra: [
          { etikett: t('Spara till fil'), kan: !tomt, kor: laddaNer },
          { etikett: t('Läs in fil…'), kor: () => filinput.current?.click() },
        ],
      }}
    >
      <input
        ref={filinput}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const fil = (e.currentTarget as HTMLInputElement).files?.[0]
          if (fil) void lasFil(fil)
          ;(e.currentTarget as HTMLInputElement).value = ''
        }}
      />
      {fel && <Notis ton="fara">{fel}</Notis>}

      <div class="falt">
        <span class="falt__etikett">{t('Minnet')}</span>
        <Val
          etikett={t('Minnet')}
          varden={LAGEN}
          valt={lage === 'pa' ? 'pa' : 'av'}
          onValj={(v) => sattMinneslage(v)}
        />
        <p class="falt__hjalp">
          {lage === 'pa'
            ? t('Efter en borttagning finns Kom ihåg? i notisen. Det som matchar visas överst i Städa.')
            : t('Avstängt: inget föreslås och inget lärs in. Det som redan ligger här finns kvar.')}
        </p>
      </div>

      {tomt ? (
        <p class="minne__text">
          {t('Ta bort en rad eller en kolumn och tryck Kom ihåg? i notisen, så hamnar den här.')}
        </p>
      ) : (
        <>
          {m.rader.length > 0 && (
            <section class="stadgrupp">
              <h3 class="stadgrupp__rubrik">{t('Rader som ska bort')}</h3>
              <ul class="minne__lista">
                {m.rader.map((r) => {
                  const har = traff?.traffadePoster.has(r.id)
                  return (
                    <li key={r.id} class={`minne__post${har ? ' minne__post--traff' : ''}`}>
                      <span class="minne__postvarden">
                        {r.varden.map((v) => (
                          <span key={v.namn} class="minne__par">
                            <span class="minne__parnamn">{v.namn}</span>
                            <span class="minne__parvarde">{v.varde}</span>
                          </span>
                        ))}
                      </span>
                      {har && <span class="minne__traff">{t('finns i filen')}</span>}
                      <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={() => taBortRadminne(r.id)}>
                        ✕
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {m.kolumner.length > 0 && (
            <section class="stadgrupp">
              <h3 class="stadgrupp__rubrik">{t('Kolumner som ska bort')}</h3>
              <ul class="minne__lista">
                {m.kolumner.map((k) => {
                  const har = traff?.traffadePoster.has(k.id)
                  return (
                    <li key={k.id} class={`minne__post${har ? ' minne__post--traff' : ''}`}>
                      <span class="minne__postvarden">
                        <span class="minne__parvarde">{k.namn}</span>
                      </span>
                      {har && <span class="minne__traff">{t('finns i filen')}</span>}
                      <button class="minne__bort" title={t('Glöm')} aria-label={t('Glöm')} onClick={() => taBortKolumnminne(k.id)}>
                        ✕
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          <p class="minne__text">
            <button
              class="lank"
              onClick={() => {
                glomMinnet()
                notify(t('Minnet är tömt.'))
              }}
            >
              {t('Töm Minnet')}
            </button>
          </p>
        </>
      )}
    </Verktygsyta>
  )
}
