import { borjaOm, notify, openFrame, undo } from '../../state/store.js'
import { klistraIn } from '../../state/edits.js'
import { vantarPaMall } from '../../state/kombinera.js'
import { rect } from '../../state/selection.js'
import { BorjaOmDialog } from '../BorjaOmDialog.jsx'
import { ExportDialog } from '../ExportDialog.jsx'
import { GrupperaDialog } from '../GrupperaDialog.jsx'
import { ImportDialog, type ImportSettings } from '../ImportDialog.jsx'
import { useEffect, useRef, useState } from 'preact/hooks'
import { DELIMITER_NAMES } from '../../core/csv/sniff.js'
import type { Delimiter, Encoding } from '../../core/types.js'
import { dataWorker } from '../../worker/client.js'
import type { ParsePreview } from '../../worker/protocol.js'
import { Kommandopalett } from '../Kommandopalett.jsx'
import { PasteDialog } from '../PasteDialog.jsx'
import { ProfilDialog } from '../ProfilDialog.jsx'
import { Installningar } from './Installningar.jsx'
import { Bekraftelse } from '../Bekraftelse.jsx'
import { celler, t, tf } from '../sprak.js'
import type { Handlingar } from './handlingar.js'
import type { SkalLage } from './lage.js'

/** Dialogerna och paletten: var och en ritas bara när dess läge säger det. */
export function Dialoger({ s, h, begransad }: { s: SkalLage; h: Handlingar; begransad: boolean }) {
  const {
    tab,
    frame,
    kö,
    setKö,
    palettOppen,
    setPalettOppen,
    lagen,
    profilerOppna,
    setProfilerOppna,
    sammanfatta,
    setSammanfatta,
    exportOppen,
    setExportOppen,
    borjaOmOppen,
    setBorjaOmOppen,
    installningarOppna,
    setInstallningarOppna,
    inklistring,
    setInklistring,
  } = s
  const { laddaFil, klistraInSomNyFil } = h
  /** Filer som ska gå genom dialogen fast gissningen var säker, och vilken flik de ersätter. */
  const manuella = useRef(new WeakMap<File, { flikId: string }>())
  return (
    <>
      <Bekraftelse />
      {installningarOppna && (
        <Installningar
          onStang={() => setInstallningarOppna(false)}
          onGlomSparat={() => lagen.current.kommandon.find((k) => k.id === 'glomsparat')?.kor()}
          onBorjaOm={() => {
            setInstallningarOppna(false)
            setBorjaOmOppen(true)
          }}
          onVisaMinnet={() => {
            setInstallningarOppna(false)
            h.oppnaTabellverktyg('minne')
          }}
        />
      )}
      {kö.length > 0 && (
        <Importsteg
          key={filId(kö[0]!)}
          file={kö[0]!}
          manuellFor={manuella.current.get(kö[0]!)}
          onAvbryt={() => {
            vantarPaMall.value = false
            setKö((current) => current.slice(1))
          }}
          onOppna={(settings, auto) =>
            void laddaFil(kö[0]!, settings, {
              ersattFlikId: manuella.current.get(kö[0]!)?.flikId,
              auto: auto
                ? {
                    beskrivning: auto,
                    andra: (flik) => {
                      // Samma fil en gång till, nu genom dialogen, och den
                      // automatiskt öppnade fliken byts ut när man är klar.
                      manuella.current.set(kö[0]!, { flikId: flik.id })
                      setKö((current) => [kö[0]!, ...current])
                    },
                  }
                : undefined,
            })
          }
        />
      )}

      {palettOppen && (
        <Kommandopalett
          kommandon={lagen.current.kommandon}
          onStang={() => setPalettOppen(false)}
        />
      )}

      {profilerOppna && tab && (
        <ProfilDialog tab={tab} onStang={() => setProfilerOppna(false)} />
      )}

      {sammanfatta && frame && (
        <GrupperaDialog
          frame={frame}
          startkolumn={sammanfatta.startkolumn}
          onStang={() => setSammanfatta(null)}
          onSkapa={(resultat, text) => {
            setSammanfatta(null)
            openFrame(resultat)
            notify(text)
          }}
        />
      )}

      {exportOppen && frame && (
        <ExportDialog
          frame={frame}
          harFilter={begransad}
          ordning={tab?.ordning?.rader}
          onStang={() => setExportOppen(false)}
          onExporterad={() => {
            setExportOppen(false)
            if (tab) tab.smutsig = false
            notify(t('Filen laddades ner.'))
          }}
        />
      )}

      {borjaOmOppen && (
        <BorjaOmDialog
          onAvbryt={() => setBorjaOmOppen(false)}
          onBorjaOm={() => {
            // Rutan stängs inte: sidan laddas om, och en ruta som försvinner
            // strax innan allt ritas om ser bara ut som ett hack.
            void borjaOm()
          }}
        />
      )}

      {inklistring && tab && (
        <PasteDialog
          plan={inklistring.plan}
          markeradeRader={rect(inklistring.sel).r2 - rect(inklistring.sel).r1 + 1}
          markeradeKolumner={rect(inklistring.sel).k2 - rect(inklistring.sel).k1 + 1}
          onAvbryt={() => setInklistring(null)}
          onNyFil={() => {
            const text = inklistring.text
            setInklistring(null)
            klistraInSomNyFil(text)
          }}
          onKlistraIn={(utoka) => {
            const andrade = klistraIn(tab, inklistring.sel, inklistring.plan, utoka)
            setInklistring(null)
            notify(tf('Klistrade in {0}.', celler(andrade)), {
              atgard: { etikett: t('Ångra'), kor: () => tab && undo(tab) },
            })
          }}
        />
      )}
    </>
  )
}

const filIder = new WeakMap<File, number>()
let nastaFilId = 1
function filId(f: File): number {
  let id = filIder.get(f)
  if (id === undefined) {
    id = nastaFilId++
    filIder.set(f, id)
  }
  return id
}

/**
 * Öppnar filen direkt när gissningen är säker, annars genom dialogen.
 *
 * Importdialogen gissade rätt på varje exempelfil och skrev själv "Ser rätt
 * ut" — och krävde ändå ett klick. Nu krävs klicket bara när det finns
 * något att ta ställning till: osäker teckenkodning, flera blad i en
 * arbetsbok, trasiga rader eller en rubrikrad som inte ser ut som en.
 * Notisen efteråt säger hur filen lästes och har knappen Ändra, så att vägen
 * till dialogen alltid finns kvar.
 */
function Importsteg({
  file,
  manuellFor,
  onAvbryt,
  onOppna,
}: {
  file: File
  /** Satt när filen uttryckligen ska gå genom dialogen. */
  manuellFor: { flikId: string } | undefined
  onAvbryt: () => void
  /** `auto` är beskrivningen av hur filen lästes, eller null när dialogen valde. */
  onOppna: (settings: ImportSettings, auto: string | null) => void
}) {
  const [visaDialog, setVisaDialog] = useState(manuellFor !== undefined)
  useEffect(() => {
    if (manuellFor !== undefined) return
    let avbruten = false
    const arExcel = /\.xlsx$/i.test(file.name)
    dataWorker
      .preview(
        file,
        { trimFields: true, skipEmptyRows: true, headerRow: 0 },
        8,
        arExcel ? { decimal: ',' } : undefined,
      )
      .then((p) => {
        if (avbruten) return
        if (!saker(p)) {
          setVisaDialog(true)
          return
        }
        const beskrivning = arExcel
          ? t('Läst som Excel med decimalkomma.')
          : tf(
              'Läst som {0}, {1}.',
              (DELIMITER_NAMES[p.delimiter as Delimiter] ?? p.delimiter).toLowerCase(),
              p.encoding.toUpperCase(),
            )
        onOppna(
          {
            delimiter: p.delimiter as Delimiter,
            encoding: p.encoding as Encoding,
            trimFields: true,
            skipEmptyRows: true,
            headerRow: 0,
            sheet: p.valdSheet,
            decimal: ',',
          },
          beskrivning,
        )
      })
      .catch(() => {
        if (!avbruten) setVisaDialog(true)
      })
    return () => {
      avbruten = true
    }
  }, [file])
  if (!visaDialog) return null
  return <ImportDialog file={file} onAvbryt={onAvbryt} onOppna={(s) => onOppna(s, null)} />
}

/** Sant när det inte finns något i förhandsvisningen som behöver ett beslut. */
function saker(p: ParsePreview): boolean {
  // 'unknown' betyder bara ASCII i provet: kodningen kan då inte vara fel.
  if (p.check.state === 'mojibake') return false
  if (p.sheets && p.sheets.length > 1) return false
  if (p.headers.length < 2) return false
  if (p.rows.length === 0) return false
  // En rubrikrad full av tal eller tomma namn är nog ingen rubrikrad.
  if (p.headers.some((h) => h.trim() === '' || /^\d+([.,]\d+)?$/.test(h.trim()))) return false
  return p.warnings.length === 0
}
