import { signal } from '@preact/signals'
import { arUppe, oppnaVy, stangVy } from './vylage.js'

/**
 * Om vyn för att slå ihop två filer är öppen.
 *
 * Samma resonemang som för kombineringen (`src/state/kombinera.ts`): vyn
 * behöver inget sessionstillstånd. Den läser rader först i körningsögonblicket
 * och sparar inga radindex mellan renderingarna, så det finns inget som kan
 * bli inaktuellt. Matchningsverkstaden är den enda som håller *arbete* över
 * tid, och därför den enda som måste upptäcka att raderna numrerats om.
 *
 * Att den ligger i en signal och inte i `App`s eget tillstånd är för att
 * kommandopaletten och verktygsradens meny ska kunna öppna den utan att
 * appen behöver skicka ned en handtagskedja.
 */
export const slaIhopOppen = arUppe('slaihop')

export function oppnaSlaIhop(): void {
  oppnaVy({ typ: 'slaihop' })
}

export function stangSlaIhop(): void {
  stangVy('slaihop')
}

/**
 * Vilka två filer vyn ska börja med, när den öppnas från fillistan.
 *
 * Fillistan vet vilka två kort som är ikryssade; vyn vet bara vilken flik
 * som är aktiv. Utan förvalet hade man fått välja om samma två filer i två
 * rullgardiner — precis det klick som listan finns för att ta bort. Läses
 * en gång när vyn monteras och nollställs sedan.
 */
export const slaIhopForval = signal<{ vanster: string; hoger: string } | null>(null)

export function oppnaSlaIhopMed(vanster: string, hoger: string): void {
  slaIhopForval.value = { vanster, hoger }
  oppnaVy({ typ: 'slaihop' })
}
