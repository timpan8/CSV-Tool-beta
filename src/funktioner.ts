/**
 * Funktioner som är byggda men avstängda tills vidare.
 *
 * Pivoten är klar kod — vy, panel, diagram, kärna och tester — men fokus
 * ligger nu på kärnfunktionerna, och en vy som inte putsas ska inte stå i
 * verktygsfältet och lova mer än vi hinner hålla. Allt ligger kvar i repot;
 * det som ändras när flaggan slås på igen är knappen i redigeringsfältet,
 * posten i paletten och att `oppnaPivot()` gör något. Pivotens e2e-tester
 * hoppas över när flaggan är av och går igen när den slås på.
 *
 * En konstant och inte en inställning: det är vi som bestämmer när pivoten
 * är redo, inte den som råkar hitta en kryssruta.
 */
export const PIVOT_AKTIV = false
