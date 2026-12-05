import { useEffect, useMemo, useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { SupportedLanguage } from "../../i18n/translations";

const ACCENT = "#e74c3c";

// Cada preview es una versión chica y estática del bloque que ese juego
// muestra arriba de su propio botón JUGAR, armada con datos de ejemplo
// hardcodeados (no importa nada en vivo de los otros repos).

interface ScaleProps {
  scale?: number;
}

// Letra V + 4 categorías de ejemplo, mismos datos que usa el propio demo de
// tuttifrutaloReact (ver EXAMPLE_ENTRIES en su Home.tsx) + una 4ta
// categoría (nombre) para completar las 4 que pidió el usuario.
const TUTTIFRUTALO_CATEGORY_LABELS: Record<SupportedLanguage, Record<string, string>> = {
  es: { pais: "País", animal: "Animal", color: "Color", nombre: "Nombre" },
  en: { pais: "Country", animal: "Animal", color: "Color", nombre: "Name" },
  pt: { pais: "País", animal: "Animal", color: "Cor", nombre: "Nome" },
  // fr ya no está en el selector de idiomas (ver LanguageContext.tsx), pero
  // el tipo lo sigue incluyendo por si queda guardado en localStorage.
  fr: { pais: "Pays", animal: "Animal", color: "Couleur", nombre: "Prénom" },
};
const TUTTIFRUTALO_ANSWERS: Record<SupportedLanguage, Record<string, string>> = {
  es: { pais: "Venezuela", animal: "Vaca", color: "Verde", nombre: "Valentina" },
  en: { pais: "Venezuela", animal: "Vulture", color: "Violet", nombre: "Victoria" },
  pt: { pais: "Venezuela", animal: "Vaca", color: "Verde", nombre: "Valentina" },
  fr: { pais: "Venezuela", animal: "Vautour", color: "Violet", nombre: "Victoire" },
};
const TUTTIFRUTALO_CATEGORY_ORDER = ["pais", "animal", "color", "nombre"];

interface TuttifrutaloPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

export function TuttifrutaloPreview({ scale = 1, lang = "es" }: TuttifrutaloPreviewProps) {
  const labels = TUTTIFRUTALO_CATEGORY_LABELS[lang] ?? TUTTIFRUTALO_CATEGORY_LABELS.es;
  const answers = TUTTIFRUTALO_ANSWERS[lang] ?? TUTTIFRUTALO_ANSWERS.es;
  const entries = TUTTIFRUTALO_CATEGORY_ORDER.map((key) => ({ label: labels[key], value: answers[key] }));
  const circleSize = 32 * scale;
  return (
    <Box sx={{
      width: "100%", height: "100%",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 0.4 * scale,
    }}>
      <Box
        sx={{
          width: circleSize, height: circleSize, borderRadius: "50%", backgroundColor: "#fff",
          border: `2px solid ${ACCENT}`, display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "monospace", fontWeight: 800, fontSize: 15 * scale, color: ACCENT,
        }}
      >
        V
      </Box>
      {/* display:grid sin columnas explícitas = una sola columna cuyo
          ancho lo marca el ítem más ancho, y el resto estira para
          igualarlo (justify-items:stretch, default de grid) — todos los
          chips terminan con el ancho del más largo sin medir nada a mano. */}
      <Box sx={{ display: "grid", gap: 0.3 * scale, justifyItems: "stretch" }}>
        {entries.map((e) => (
          <Box
            key={e.label}
            sx={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 * scale,
              backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "999px",
              px: 1 * scale, py: 0.2 * scale, whiteSpace: "nowrap",
            }}
          >
            <Typography sx={{ fontSize: 8 * scale, color: "#999", fontWeight: 700, textTransform: "uppercase", lineHeight: 1.1 }}>
              {e.label}:
            </Typography>
            <Typography sx={{ fontSize: 9 * scale, color: "#333", fontWeight: 700, lineHeight: 1.1 }}>
              {e.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// "Sopa de letras" / "Word search" / "Caça-palavras" — una fila resaltada
// por palabra, centrada en una grilla de ancho fijo (8, lo justo para que
// entre "PALAVRAS" sin recortar). El resto se rellena con letras al azar.
const ENSOPALO_WORDS: Record<SupportedLanguage, string[]> = {
  es: ["SOPA", "DE", "LETRAS"],
  en: ["WORD", "SEARCH"],
  pt: ["CAÇA", "PALAVRAS"],
  // fr ya no está en el selector de idiomas (ver LanguageContext.tsx), pero
  // el tipo lo sigue incluyendo por si queda guardado en localStorage.
  fr: ["MOTS", "MÊLÉS"],
};
const FILLER_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ENSOPALO_GRID_WIDTH = 8;

function randomFillerLetter(): string {
  return FILLER_LETTERS[Math.floor(Math.random() * FILLER_LETTERS.length)];
}

interface EnsopaloPreviewProps {
  lang?: SupportedLanguage;
}

export function EnsopaloPreview({ lang = "es" }: EnsopaloPreviewProps) {
  const words = ENSOPALO_WORDS[lang] ?? ENSOPALO_WORDS.es;

  const { grid, found } = useMemo(() => {
    const rows: string[] = [];
    const foundSet = new Set<string>();
    const pushFillerRow = () => {
      rows.push(Array.from({ length: ENSOPALO_GRID_WIDTH }, randomFillerLetter).join(""));
    };
    pushFillerRow();
    words.forEach((word) => {
      const start = Math.max(0, Math.floor((ENSOPALO_GRID_WIDTH - word.length) / 2));
      const rowIndex = rows.length;
      const chars = Array.from({ length: ENSOPALO_GRID_WIDTH }, (_, c) => {
        const wordIndex = c - start;
        if (wordIndex >= 0 && wordIndex < word.length) {
          foundSet.add(`${rowIndex}-${c}`);
          return word[wordIndex];
        }
        return randomFillerLetter();
      });
      rows.push(chars.join(""));
      pushFillerRow();
    });
    return { grid: rows, found: foundSet };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.join("|")]);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${ENSOPALO_GRID_WIDTH}, 1fr)`, gap: "2px", width: "100%" }}>
      {grid.map((row, r) =>
        [...row].map((ch, c) => (
          <Box
            key={`${r}-${c}`}
            sx={{
              aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "monospace", fontSize: 10, fontWeight: 700, borderRadius: "3px",
              backgroundColor: found.has(`${r}-${c}`) ? "#22c55e" : "#f1f1f1",
              color: found.has(`${r}-${c}`) ? "#fff" : "#888",
            }}
          >
            {ch}
          </Box>
        )),
      )}
    </Box>
  );
}

// Cadena de ejemplo por idioma — en castellano se encadena por la última
// sílaba (CA-SA, SA-PO, PO-ZO, mecánica real del juego en ese idioma); en
// el resto el juego real encadena por la última LETRA en vez de sílaba
// (ver getChallengeLetter en enganchadoReact/src/utils/wordEngineEn.ts /
// wordEnginePt.ts), así que las palabras de ejemplo siguen esa otra regla.
const ENGANCHALO_CHAINS: Record<SupportedLanguage, string[]> = {
  es: ["CASA", "SAPO", "POZO"],
  en: ["DOOR", "ROCK", "KITE"],
  pt: ["CASA", "AMOR", "RIO"],
  // fr ya no está en el selector de idiomas (ver LanguageContext.tsx), pero
  // el tipo lo sigue incluyendo por si queda guardado en localStorage.
  fr: ["PORTE", "ECOLE", "ETOILE"],
};

interface EnganchaloPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

export function EnganchaloPreview({ scale = 1, lang = "es" }: EnganchaloPreviewProps) {
  const words = ENGANCHALO_CHAINS[lang] ?? ENGANCHALO_CHAINS.es;
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 0.5 * scale }}>
      {words.map((w, i) => (
        <Box key={w} sx={{ display: "flex", alignItems: "center", gap: 0.5 * scale }}>
          <Box
            sx={{
              px: 1 * scale, py: 0.5 * scale, borderRadius: "8px",
              backgroundColor: i === words.length - 1 ? `${ACCENT}22` : "#e5e7eb",
              border: i === words.length - 1 ? `2px solid ${ACCENT}` : "none",
              fontFamily: "monospace", fontSize: 12 * scale, fontWeight: 800, color: "#333",
            }}
          >
            {w}
          </Box>
          {i < words.length - 1 && (
            <Typography sx={{ color: ACCENT, fontWeight: 900, fontSize: 14 * scale }}>→</Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

export function EnroscadoPreview({ scale = 1 }: ScaleProps) {
  const size = 120 * scale;
  const dotSize = 18 * scale;
  // Bien grueso a propósito — más ancho que el diámetro de un punto, así
  // tapa parte de las letras (como en la referencia) en vez de solo
  // asomar en los bordes.
  const ringWidth = dotSize * 1.3;
  // Mismo radio para el <circle> del SVG y para las letras — así el trazo
  // del aro pasa matemáticamente por el centro exacto de cada punto, sin
  // depender de box-sizing/border de CSS (ahí es donde fallaban los
  // intentos anteriores: dos elementos distintos con offsets calculados
  // por separado, que nunca terminaban de coincidir a simple vista).
  const radius = size / 2 - dotSize / 2;
  // El trazo del aro (ringWidth, grueso a propósito) sobresale del
  // círculo de radio `radius` — si el <svg> mide exactamente `size`, ese
  // sobrante se recorta justo en los 4 puntos cardinales (donde el aro
  // llega más lejos del centro en línea recta). El lienzo del SVG tiene
  // que ser más grande que `size` para que quepa entero; el Box de afuera
  // se queda en `size` (el tamaño que espera el resto del layout) y el
  // SVG se centra encima con un offset negativo.
  const svgSize = size + ringWidth;
  const svgOffset = (svgSize - size) / 2;
  const letters = "ABCDEFGHIJKLMNOP".split(""); // 16 en vez de 26, para que se note el espacio entre los puntos
  const statusColor = (i: number) => {
    if (i < 4) return "#2ecc71"; // correcta
    if (i === 4) return "#f1c40f"; // activa
    return "#1565c0"; // pendiente
  };
  return (
    <Box sx={{ position: "relative", width: size, height: size }}>
      <svg width={svgSize} height={svgSize} style={{ position: "absolute", top: -svgOffset, left: -svgOffset }}>
        <circle cx={svgSize / 2} cy={svgSize / 2} r={radius} fill="none" stroke="#d8e6f8" strokeWidth={ringWidth} />
      </svg>
      {letters.map((letter, i) => {
        const angle = (i / letters.length) * 2 * Math.PI - Math.PI / 2;
        const x = size / 2 + radius * Math.cos(angle);
        const y = size / 2 + radius * Math.sin(angle);
        return (
          <Box
            key={letter}
            sx={{
              position: "absolute", left: x - dotSize / 2, top: y - dotSize / 2, width: dotSize, height: dotSize, borderRadius: "50%",
              backgroundColor: statusColor(i),
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: 9 * scale, fontWeight: 800, lineHeight: 1, fontFamily: "inherit",
            }}
          >
            {letter}
          </Box>
        );
      })}
    </Box>
  );
}

// Tablero a mitad de partida: arriba cae una ficha en T (3 arriba + 1
// colgando del medio, igual que una pieza real de Letris), y abajo un
// tablero ya asentado con relleno disperso (no todas las celdas ocupadas,
// como un juego real) con 2 filas resaltadas en verde deletreando "forma
// palabras" — una palabra por fila, traducida por idioma.
const LETRIS_WORDS: Record<SupportedLanguage, [string, string]> = {
  es: ["FORMA", "PALABRAS"],
  en: ["FORM", "WORDS"],
  pt: ["FORME", "PALAVRAS"],
  // fr ya no está en el selector de idiomas (ver LanguageContext.tsx), pero
  // el tipo lo sigue incluyendo por si queda guardado en localStorage.
  fr: ["FORME", "MOTS"],
};
const LETRIS_GRID_COLS = 8;
const LETRIS_PIECE_COLOR = "#9b59b6";
const LETRIS_FILLER_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function randomLetrisFiller(): string {
  return LETRIS_FILLER_POOL[Math.floor(Math.random() * LETRIS_FILLER_POOL.length)];
}

type LetrisCell = { letter: string; kind: "empty" | "piece" | "selected" | "filler" };

function letrisEmptyRow(): LetrisCell[] {
  return Array.from({ length: LETRIS_GRID_COLS }, () => ({ letter: "", kind: "empty" }));
}

// La palabra centrada y resaltada; el resto de la fila queda disperso —
// alguna letra suelta, bastante vacío — en vez de completarla entera.
function letrisWordRow(word: string): LetrisCell[] {
  const start = Math.max(0, Math.floor((LETRIS_GRID_COLS - word.length) / 2));
  return Array.from({ length: LETRIS_GRID_COLS }, (_, c) => {
    const i = c - start;
    if (i >= 0 && i < word.length) return { letter: word[i], kind: "selected" };
    if (Math.random() < 0.45) return { letter: randomLetrisFiller(), kind: "filler" };
    return { letter: "", kind: "empty" };
  });
}

function letrisFillerRow(): LetrisCell[] {
  return Array.from({ length: LETRIS_GRID_COLS }, () =>
    Math.random() < 0.6 ? { letter: randomLetrisFiller(), kind: "filler" as const } : { letter: "", kind: "empty" as const },
  );
}

interface LetrisPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

export function LetrisPreview({ scale = 1, lang = "es" }: LetrisPreviewProps) {
  const [word1, word2] = LETRIS_WORDS[lang] ?? LETRIS_WORDS.es;

  const grid = useMemo(() => {
    const rows: LetrisCell[][] = [];
    rows.push(letrisEmptyRow()); // aire arriba de la pieza que cae

    // Pieza en T: 3 celdas en fila + 1 colgando del medio.
    const pieceRow = letrisEmptyRow();
    const pieceCol = Math.floor(LETRIS_GRID_COLS / 2) - 1;
    [0, 1, 2].forEach((i) => { pieceRow[pieceCol + i] = { letter: randomLetrisFiller(), kind: "piece" }; });
    rows.push(pieceRow);
    const nubRow = letrisEmptyRow();
    nubRow[pieceCol + 1] = { letter: randomLetrisFiller(), kind: "piece" };
    rows.push(nubRow);

    rows.push(letrisFillerRow());
    rows.push(letrisWordRow(word1));
    rows.push(letrisFillerRow());
    rows.push(letrisWordRow(word2));
    rows.push(letrisFillerRow());

    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word1, word2]);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${LETRIS_GRID_COLS}, 1fr)`, gap: `${2 * scale}px`, width: "100%" }}>
      {grid.map((row, r) =>
        row.map((cell, c) => (
          <Box
            key={`${r}-${c}`}
            sx={{
              aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "monospace", fontSize: 10 * scale, fontWeight: 800, borderRadius: "3px",
              backgroundColor:
                cell.kind === "empty" ? "#f1f1f1"
                : cell.kind === "piece" ? LETRIS_PIECE_COLOR
                : cell.kind === "selected" ? "#22c55e"
                : "#fce4e1",
              color: cell.kind === "empty" ? "transparent" : cell.kind === "filler" ? ACCENT : "#fff",
            }}
          >
            {cell.letter}
          </Box>
        )),
      )}
    </Box>
  );
}

// "Forma palabras" / "Form words" / "Forme palavras" — la víbora (cuerpo
// verde + cabeza roja) serpentea en forma de U (baja por la columna
// izquierda, cruza por la fila de abajo, sube por la columna derecha) para
// deletrear la frase — más parecido a un camino real de la víbora que un
// zigzag fila por fila. Quedan algunas letras sueltas (fichas rosas, como
// la comida del juego real) dispersas en las celdas libres del interior.
// Las dos palabras por separado — entre una y otra va una "X" (ficha
// marcador, no es parte de ninguna palabra) en vez de dejar un hueco.
const VIBOREALO_WORDS: Record<SupportedLanguage, [string, string]> = {
  es: ["FORMA", "PALABRAS"],
  en: ["FORM", "WORDS"],
  pt: ["FORME", "PALAVRAS"],
  // fr ya no está en el selector de idiomas (ver LanguageContext.tsx), pero
  // el tipo lo sigue incluyendo por si queda guardado en localStorage.
  fr: ["FORME", "MOTS"],
};
const VIBOREALO_GRID_COLS = 5;
const VIBOREALO_LOOSE_LETTERS = ["Q", "Z", "E"];

// Baja por la col. 0, cruza la última fila, sube por la última columna —
// la "U" del dibujo de referencia. Puede quedar más larga que lo que hace
// falta (letras + cabeza); el resto simplemente no se usa.
function buildStaplePath(rows: number, cols: number): { row: number; col: number }[] {
  const path: { row: number; col: number }[] = [];
  for (let r = 0; r < rows; r++) path.push({ row: r, col: 0 });
  for (let c = 1; c < cols; c++) path.push({ row: rows - 1, col: c });
  for (let r = rows - 2; r >= 0; r--) path.push({ row: r, col: cols - 1 });
  return path;
}

interface ViborealoPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

type ViborealoCell = { letter: string; kind: "body" | "head" | "tile" | "divider" };

export function ViborealoPreview({ scale = 1, lang = "es" }: ViborealoPreviewProps) {
  const [word1, word2] = VIBOREALO_WORDS[lang] ?? VIBOREALO_WORDS.es;
  const cellSize = 20 * scale;

  const { rows, cellAt } = useMemo(() => {
    // Secuencia completa del cuerpo: palabra 1 + "X" separadora + palabra 2.
    const sequence: { letter: string; kind: ViborealoCell["kind"] }[] = [
      ...[...word1].map((letter) => ({ letter, kind: "body" as const })),
      { letter: "X", kind: "divider" as const },
      ...[...word2].map((letter) => ({ letter, kind: "body" as const })),
    ];
    const totalCells = sequence.length + 1; // secuencia + cabeza
    const rowCount = Math.max(3, Math.ceil((totalCells - VIBOREALO_GRID_COLS + 2) / 2));
    const grid: (ViborealoCell | null)[][] = Array.from(
      { length: rowCount },
      () => Array(VIBOREALO_GRID_COLS).fill(null),
    );
    const path = buildStaplePath(rowCount, VIBOREALO_GRID_COLS);

    sequence.forEach((cell, i) => {
      const { row, col } = path[i];
      grid[row][col] = cell;
    });
    const headPos = path[sequence.length];
    grid[headPos.row][headPos.col] = { letter: "", kind: "head" };

    const freeCells: { row: number; col: number }[] = [];
    grid.forEach((r, row) => r.forEach((cell, col) => { if (!cell) freeCells.push({ row, col }); }));
    VIBOREALO_LOOSE_LETTERS.forEach((letter, i) => {
      const pos = freeCells[Math.floor((i + 0.5) * (freeCells.length / VIBOREALO_LOOSE_LETTERS.length))];
      if (pos) grid[pos.row][pos.col] = { letter, kind: "tile" };
    });

    return { rows: grid.length, cellAt: grid };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word1, word2]);

  return (
    <Box sx={{
      display: "grid",
      gridTemplateColumns: `repeat(${VIBOREALO_GRID_COLS}, ${cellSize}px)`,
      gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
      gap: `${3 * scale}px`,
    }}>
      {cellAt.map((row, r) =>
        row.map((cell, c) => (
          <Box
            key={`${r}-${c}`}
            sx={{
              position: "relative",
              width: cellSize, height: cellSize, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "monospace", fontSize: 11 * scale, fontWeight: 800,
              // Más redondeado arriba que abajo: da la idea de un hocico
              // apuntando hacia arriba (la víbora sube hasta acá).
              borderRadius: cell?.kind === "head" ? "55% 55% 20% 20%" : "4px",
              border: cell?.kind === "divider" ? `1px solid ${ACCENT}55` : "none",
              backgroundColor:
                !cell ? "transparent"
                : cell.kind === "body" ? "#22c55e"
                : cell.kind === "head" ? "#c0392b"
                : cell.kind === "divider" ? "#ffffff"
                : "#fce4e1",
              color: cell?.kind === "tile" || cell?.kind === "divider" ? ACCENT : "#fff",
            }}
          >
            {cell?.kind === "head" ? (
              <>
                <Box sx={{ position: "absolute", top: "24%", left: "22%", width: "18%", height: "18%", borderRadius: "50%", backgroundColor: "#fff" }} />
                <Box sx={{ position: "absolute", top: "24%", left: "60%", width: "18%", height: "18%", borderRadius: "50%", backgroundColor: "#fff" }} />
              </>
            ) : (
              cell?.letter ?? ""
            )}
          </Box>
        )),
      )}
    </Box>
  );
}

// Carrusel de escenas reales del juego (mismo criterio que
// ImaginaloCarousel): grilla de 16 emoji con una celda resaltada, un
// título chico arriba que cambia según la mecánica real de esa ronda —
// "encontrá el diferente" no es la única variante, también está "encontrá
// el que no pertenece" (grupo temático + 1 intruso) y "encontrá X"
// (bandera/objeto puntual). Títulos largos, por eso van en fuente chica.
interface EmojionadoScene {
  titles: Record<SupportedLanguage, string>;
  emojis: string[]; // 16, con el target ya insertado
  targetIndex: number;
}

const EMOJIONADO_SCENES: EmojionadoScene[] = [
  {
    titles: {
      es: "Encontrá el emoji diferente",
      en: "Find the different emoji",
      pt: "Encontre o emoji diferente",
      fr: "Trouve l'emoji différent",
    },
    emojis: ["🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍒", "🍎", "🍒", "🍒", "🍒", "🍒"],
    targetIndex: 11,
  },
  {
    titles: {
      es: "Encontrá el emoji diferente",
      en: "Find the different emoji",
      pt: "Encontre o emoji diferente",
      fr: "Trouve l'emoji différent",
    },
    emojis: ["😒", "😒", "😒", "😒", "😒", "😒", "😒", "😏", "😒", "😒", "😒", "😒", "😒", "😒", "😒", "😒"],
    targetIndex: 7,
  },
  {
    titles: {
      es: "Encontrá el que no pertenece",
      en: "Find the one that doesn't belong",
      pt: "Encontre o que não pertence",
      fr: "Trouve l'intrus",
    },
    emojis: ["🌸", "🌱", "🍀", "🥀", "🌻", "🌴", "🌾", "🌿", "🌷", "🍀", "🌹", "🌵", "🌷", "🌺", "🌳", "💗"],
    targetIndex: 15,
  },
  {
    titles: {
      es: "Encontrá la bandera Argentina",
      en: "Find the Argentina flag",
      pt: "Encontre a bandeira da Argentina",
      fr: "Trouve le drapeau argentin",
    },
    emojis: ["🇬🇭", "🇰🇷", "🇨🇲", "🇩🇰", "🇸🇳", "🇦🇷", "🇧🇪", "🇳🇱", "🇸🇦", "🇳🇴", "🇷🇸", "🇭🇺", "🇨🇴", "🇺🇦", "🇨🇭", "🇫🇮"],
    targetIndex: 5,
  },
  {
    titles: {
      es: "Encontrá la uva",
      en: "Find the grapes",
      pt: "Encontre a uva",
      fr: "Trouve le raisin",
    },
    emojis: ["⚽", "🐰", "🦭", "🐨", "🥜", "🍎", "🍇", "🫑", "🦌", "🥑", "🥏", "🏒", "♟️", "🦞", "🐛", "🦟"],
    targetIndex: 6,
  },
];
const EMOJIONADO_ROTATE_MS = 2500;

interface EmojionadoPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

export function EmojionadoPreview({ scale = 1, lang = "es" }: EmojionadoPreviewProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % EMOJIONADO_SCENES.length), EMOJIONADO_ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  const scene = EMOJIONADO_SCENES[index];
  const title = scene.titles[lang] ?? scene.titles.es;

  return (
    <Box
      sx={{
        width: "100%", height: "100%",
        display: "flex", alignItems: "center", justifyContent: "center",
        "& .fade-in": { animation: "emojionadoFadeIn 0.4s ease" },
        "@keyframes emojionadoFadeIn": { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
      }}
    >
      <Box key={index} className="fade-in" sx={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 * scale }}>
        <Typography sx={{ fontSize: 8 * scale, color: "#999", fontWeight: 700, textAlign: "center", lineHeight: 1.25, px: 0.5 }}>
          {title}
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: `${3 * scale}px`, width: "90%" }}>
          {scene.emojis.map((e, i) => (
            <Box
              key={i}
              sx={{
                aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13 * scale, borderRadius: "6px",
                backgroundColor: i === scene.targetIndex ? `${ACCENT}18` : "#f5f5f5",
                border: i === scene.targetIndex ? `1.5px solid ${ACCENT}` : "none",
              }}
            >
              {e}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

// "Sumá 10 · formá palabras · juntá frutas" — Encastralo tiene 3 variantes,
// pero el preview se centra en "palabras" (la variante principal del
// juego, ver tagline en su propio translations.ts) para que se entienda
// de un vistazo, igual que el resto de los previews de acá se centran en
// una sola idea. Misma paleta real que usa el juego: piezas de colores
// (ver PIECE_COLORS en game/constants.ts de encastraloReact), celdas ya
// encastradas en blanco con texto oscuro, camino borrado en verde.
const ENCASTRALO_WORDS: Record<SupportedLanguage, string> = {
  es: "SOL",
  en: "SUN",
  pt: "SOL",
  fr: "SOL",
};
const ENCASTRALO_PIECE_COLOR = "#7b6cf6";
const ENCASTRALO_GRID_COLS = 6;

type EncastraloCell = { letter: string; kind: "empty" | "piece" | "cleared" | "locked" };

function encastraloEmptyRow(): EncastraloCell[] {
  return Array.from({ length: ENCASTRALO_GRID_COLS }, () => ({ letter: "", kind: "empty" }));
}

const ENCASTRALO_FILLER_POOL = ["R", "T", "N", "M", "Q", "K"];
function randomEncastraloFiller(): string {
  return ENCASTRALO_FILLER_POOL[Math.floor(Math.random() * ENCASTRALO_FILLER_POOL.length)];
}

// Una palabra centrada y resaltada en verde (seleccionada); el resto de la
// fila queda con alguna letra suelta.
function encastraloWordRow(word: string): EncastraloCell[] {
  const start = Math.max(0, Math.floor((ENCASTRALO_GRID_COLS - word.length) / 2));
  return Array.from({ length: ENCASTRALO_GRID_COLS }, (_, c) => {
    const i = c - start;
    if (i >= 0 && i < word.length) return { letter: word[i], kind: "cleared" as const };
    if (Math.random() < 0.2) return { letter: randomEncastraloFiller(), kind: "locked" as const };
    return { letter: "", kind: "empty" as const };
  });
}

// Una línea con letras sueltas dispersas (las fichas ya asentadas en blanco).
function encastraloLooseRow(): EncastraloCell[] {
  return Array.from({ length: ENCASTRALO_GRID_COLS }, () =>
    Math.random() < 0.5 ? { letter: randomEncastraloFiller(), kind: "locked" as const } : { letter: "", kind: "empty" as const },
  );
}

interface EncastraloPreviewProps extends ScaleProps {
  lang?: SupportedLanguage;
}

export function EncastraloPreview({ scale = 1, lang = "es" }: EncastraloPreviewProps) {
  const word = ENCASTRALO_WORDS[lang] ?? ENCASTRALO_WORDS.es;

  const grid = useMemo(() => {
    const rows: EncastraloCell[][] = [];

    // Arriba, centrada: la pieza en "U" violeta rodeando una letra en blanco.
    // Cada celda de la pieza lleva su letra (como las piezas reales del juego).
    //   V  W  V      (V = celda violeta con letra; W = la letra blanca rodeada)
    //   V  V  V
    const col = Math.floor(ENCASTRALO_GRID_COLS / 2) - 1; // deja la U centrada (3 de ancho): cols 2-3-4
    const uTop = encastraloEmptyRow();
    uTop[col] = { letter: randomEncastraloFiller(), kind: "piece" };
    uTop[col + 1] = { letter: randomEncastraloFiller(), kind: "locked" }; // letra en blanco rodeada
    uTop[col + 2] = { letter: randomEncastraloFiller(), kind: "piece" };
    const uBottom = encastraloEmptyRow();
    uBottom[col] = { letter: randomEncastraloFiller(), kind: "piece" };
    uBottom[col + 1] = { letter: randomEncastraloFiller(), kind: "piece" };
    uBottom[col + 2] = { letter: randomEncastraloFiller(), kind: "piece" };
    rows.push(uTop, uBottom);
    rows.push(encastraloEmptyRow()); // aire entre la pieza de arriba y las líneas de abajo

    // Abajo de todo: dos líneas de letras con una palabra en verde en el medio.
    rows.push(encastraloLooseRow());
    rows.push(encastraloWordRow(word));
    rows.push(encastraloLooseRow());

    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${ENCASTRALO_GRID_COLS}, 1fr)`, gap: `${2 * scale}px`, width: "100%" }}>
      {grid.map((row, r) =>
        row.map((cell, c) => (
          <Box
            key={`${r}-${c}`}
            sx={{
              aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "monospace", fontSize: 10 * scale, fontWeight: 800, borderRadius: "3px",
              backgroundColor:
                cell.kind === "empty" ? "#f1f1f1"
                : cell.kind === "piece" ? ENCASTRALO_PIECE_COLOR
                : cell.kind === "cleared" ? "#22c55e"
                : "#fff",
              color: cell.kind === "empty" ? "transparent" : cell.kind === "locked" ? "#333" : "#fff",
              boxShadow: cell.kind === "locked" ? "inset 0 0 0 1px #e0e0e0" : "none",
            }}
          >
            {cell.letter}
          </Box>
        )),
      )}
    </Box>
  );
}

// Foto estática (no la animación real de embocaloReact: acá no hay timers,
// solo el frame final) de la grilla hexagonal con la palabra "SOL" ya
// resaltada en rojo — mismo criterio que el resto de los previews, datos
// de ejemplo fijos, nada importado del otro repo.
const EMBOCALO_GRID: (string | null)[][] = [
  ["J", "E", "N", "J", "M", "D"],
  ["Z", "Q", "W", "X", "Y", "K"],
  ["P", "S", "O", "L", "A", "B"],
];
const EMBOCALO_WORD_ROW = 2;
const EMBOCALO_WORD_COLS = [1, 2, 3];

export function EmbocaloPreview({ scale = 1 }: ScaleProps) {
  // 6 columnas (+ el corrimiento de media celda de la fila impar) es más
  // ancho que las grillas de 4-5 del resto de los previews — con el mismo
  // tamaño base que esas, se recortaba contra el borde del recuadro
  // (overflow:hidden en el wrapper de Home.tsx). 20px entra con margen.
  const cell = 20 * scale;
  const gap = cell * 0.12;

  return (
    // height:"100%" + justifyContent:"space-between": antes la grilla y el
    // disparador quedaban apilados con un margen fijo entre ellos, así que
    // la distancia real hasta el borde de abajo variaba según cuánto
    // espacio sobrante dejara el recuadro cuadrado del wrapper (quedaba
    // pegado en unos tamaños, lejísimos en otros). Llenando el alto
    // disponible y empujando cada bloque a un extremo, el hueco entre el
    // disparador y el borde inferior de la card gris queda fijo en los 4px
    // de mb de abajo, sin importar cuánto mida el cuadrado por breakpoint.
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", height: "100%", width: "100%" }}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: `${gap}px`, alignItems: "center" }}>
        {EMBOCALO_GRID.map((row, r) => (
          <Box key={r} sx={{ display: "flex", gap: `${gap}px`, ml: r % 2 === 1 ? `${cell / 2}px` : 0 }}>
            {row.map((letter, c) => {
              const selected = r === EMBOCALO_WORD_ROW && EMBOCALO_WORD_COLS.includes(c);
              return (
                <Box
                  key={c}
                  sx={{
                    width: cell, height: cell, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, fontSize: cell * 0.42,
                    backgroundColor: selected ? ACCENT : "#fff",
                    color: selected ? "#fff" : ACCENT,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                  }}
                >
                  {letter}
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* Burbuja + flecha del disparador, como en el juego real — sin
          esto la foto era solo el tablero, sin ningún indicio de que se
          dispara desde abajo. mb:"4px" fijo: el pedido explícito era que
          quede a 4px del borde inferior de la card gris, ni pegado ni con
          un hueco grande. */}
      <Box sx={{ mb: "4px", display: "flex", flexDirection: "column", alignItems: "center", gap: `${gap}px` }}>
        <Typography component="span" sx={{ color: ACCENT, fontSize: cell * 0.55, lineHeight: 1 }}>
          ↑
        </Typography>
        <Box sx={{
          width: cell, height: cell, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: cell * 0.42,
          backgroundColor: "#fff", color: ACCENT,
          boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
        }}>
          T
        </Box>
      </Box>
    </Box>
  );
}

// Foto estática (sin timers, mismo criterio que EmbocaloPreview de arriba)
// del marco biselado rojo/blanco de minadosReact: header (contador +
// carita + vidas) y grilla comparten un solo panel, como en el juego real
// ("unido a la grilla" — ver MinesweeperHeader/index.tsx ahí). Celdas
// ocultas en rojo, unas pocas reveladas con su número de letras vecinas,
// una reclamada con bandera (verde) y una pisada por error (bomba,
// colorada brillante) — y abajo, la carta de la palabra ya encontrada
// (mismo look que ClueLetterSlots del juego real). Mina/bandera/carita
// dibujadas a mano (SVG inline), no emoji — mismo criterio que
// MineIcon.tsx/ClassicFlagIcon.tsx/SmileyIcon.tsx del juego real: un
// emoji cae a un glifo irreconocible en dispositivos sin fuente de color.
const MINADOS_HIDDEN = "#e74c3c";
const MINADOS_REVEALED = "#ffffff";
const MINADOS_FOUND = "#a6f184";
const MINADOS_EXPLODED = "#ff3c3c";
const MINADOS_BEVEL_LIGHT = "#ffffff";
const MINADOS_BEVEL_DARK = "#a83228";
const MINADOS_NUMBER_COLORS: Record<number, string> = { 1: "#1565c0", 2: "#2e7d32", 3: "#c62828" };

type MinadosCell = { kind: "hidden" | "revealed" | "found" | "exploded"; value?: number };

const MINADOS_GRID: MinadosCell[][] = [
  [{ kind: "hidden" }, { kind: "hidden" }, { kind: "revealed", value: 1 }, { kind: "hidden" }, { kind: "hidden" }],
  [{ kind: "hidden" }, { kind: "found" }, { kind: "revealed", value: 2 }, { kind: "revealed", value: 1 }, { kind: "hidden" }],
  [{ kind: "revealed", value: 1 }, { kind: "revealed", value: 1 }, { kind: "exploded" }, { kind: "hidden" }, { kind: "hidden" }],
  [{ kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }],
  [{ kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }],
];

function MinadosMineIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <g stroke="#000" strokeWidth="1.6" strokeLinecap="round">
        <line x1="12" y1="2.5" x2="12" y2="21.5" />
        <line x1="2.5" y1="12" x2="21.5" y2="12" />
        <line x1="5.5" y1="5.5" x2="18.5" y2="18.5" />
        <line x1="18.5" y1="5.5" x2="5.5" y2="18.5" />
      </g>
      <circle cx="12" cy="12" r="6" fill="#000" />
      <circle cx="9.7" cy="9.7" r="1.3" fill="#fff" />
    </svg>
  );
}

function MinadosFlagIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <rect x="10.25" y="3" width="1.5" height="15" fill="#000" />
      <path d="M11.75 4 L19 7.5 L11.75 11 Z" fill="#d32f2f" />
      <rect x="7" y="18" width="9" height="2" fill="#000" />
    </svg>
  );
}

function MinadosSmileyIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill="#ffd500" stroke="#000" strokeWidth="1.2" />
      <circle cx="8.3" cy="9.5" r="1.3" fill="#000" />
      <circle cx="15.7" cy="9.5" r="1.3" fill="#000" />
      <path d="M7.5 14.5C8.5 17 15.5 17 16.5 14.5" stroke="#000" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MinadosHeartIcon({ size, filled }: { size: number; filled: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? "#ff3b3b" : "#5a2020"}
      />
    </svg>
  );
}

function MinadosLedScreen({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: "2px",
        boxSizing: "border-box",
        backgroundColor: "#200000",
        border: "1px solid",
        borderTopColor: "#7b7b7b", borderLeftColor: "#7b7b7b",
        borderRightColor: "#ffffff", borderBottomColor: "#ffffff",
        px: "3px", height: "100%",
      }}
    >
      {children}
    </Box>
  );
}

export function MinadosPreview({ scale = 1 }: ScaleProps) {
  // Más chico que el resto de los previews (16 vs los ~20-22 habituales)
  // — pedido real: "achica los cuadrados de la grilla".
  const cell = 16 * scale;
  const gap = cell * 0.08;
  const headerHeight = cell * 1.1;

  return (
    <Box
      sx={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between",
        height: "100%", width: "100%",
      }}
    >
      <Box sx={{ backgroundColor: MINADOS_HIDDEN, border: "2px solid", borderTopColor: MINADOS_BEVEL_LIGHT, borderLeftColor: MINADOS_BEVEL_LIGHT, borderRightColor: MINADOS_BEVEL_DARK, borderBottomColor: MINADOS_BEVEL_DARK, p: `${gap * 2}px` }}>
        {/* Header + grilla en un solo marco, como en el juego real
            (pedido real: "ponele el header del buscaminas"). */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: headerHeight, mb: `${gap * 2}px` }}>
          <MinadosLedScreen>
            {"009".split("").map((d, i) => (
              <Box key={i} sx={{ width: cell * 0.4, textAlign: "center", fontFamily: "monospace", fontWeight: 800, fontSize: cell * 0.55, color: "#ff3b3b" }}>
                {d}
              </Box>
            ))}
          </MinadosLedScreen>
          <Box
            sx={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: headerHeight, height: headerHeight, boxSizing: "border-box",
              backgroundColor: MINADOS_HIDDEN,
              border: "1px solid", borderTopColor: MINADOS_BEVEL_LIGHT, borderLeftColor: MINADOS_BEVEL_LIGHT,
              borderRightColor: MINADOS_BEVEL_DARK, borderBottomColor: MINADOS_BEVEL_DARK,
            }}
          >
            <MinadosSmileyIcon size={cell * 0.85} />
          </Box>
          <MinadosLedScreen>
            {[0, 1, 2].map((i) => (
              <MinadosHeartIcon key={i} size={cell * 0.45} filled />
            ))}
          </MinadosLedScreen>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: `${gap}px` }}>
          {MINADOS_GRID.map((row, r) => (
            <Box key={r} sx={{ display: "flex", gap: `${gap}px` }}>
              {row.map((c, i) => (
                <Box
                  key={i}
                  sx={{
                    width: cell, height: cell,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "monospace", fontWeight: 800, fontSize: cell * 0.5,
                    backgroundColor:
                      c.kind === "exploded" ? MINADOS_EXPLODED
                      : c.kind === "found" ? MINADOS_FOUND
                      : c.kind === "revealed" ? MINADOS_REVEALED
                      : MINADOS_HIDDEN,
                    color: c.value ? MINADOS_NUMBER_COLORS[c.value] : "transparent",
                    boxShadow: c.kind === "hidden" ? "inset 1px 1px 0 rgba(255,255,255,0.5), inset -1px -1px 0 rgba(0,0,0,0.25)" : "inset 0 0 0 1px #ddd",
                  }}
                >
                  {c.value}
                  {c.kind === "found" && <MinadosFlagIcon size={cell * 0.6} />}
                  {c.kind === "exploded" && <MinadosMineIcon size={cell * 0.65} />}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ mb: "4px", display: "flex", gap: `${gap * 1.5}px` }}>
        {["S", "O", "L"].map((letter, i) => (
          <Box
            key={i}
            sx={{
              width: cell * 0.9, height: cell * 1.05, borderRadius: "4px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: cell * 0.5,
              backgroundColor: "#fff", color: "#111827",
              boxShadow: "inset 0 0 0 2px #1f2f64",
            }}
          >
            {letter}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
