import { ReactNode } from "react";
import Layout from "../components/Layout";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import LanguageSelector from "../components/LanguageSelector";
import HubAdPromoBanner from "../ads/HubAdPromoBanner";
import ShareButtons from "../ads/ShareButtons";
import { useLanguage } from "../i18n/LanguageContext";
import { SupportedLanguage } from "../i18n/translations";
import { track } from "../lib/analytics";
import ImaginaloCarousel from "../components/ImaginaloCarousel";
import {
  TuttifrutaloPreview,
  EnsopaloPreview,
  EnganchaloPreview,
  EnroscadoPreview,
  LetrisPreview,
  EmojionadoPreview,
  ViborealoPreview,
  EncastraloPreview,
  EmbocaloPreview,
  MinadosPreview,
} from "../components/GamePreviews";

// es/en/pt — mismo alcance que el resto del hub (adFallbackCopy.ts,
// HubAdPromoBanner, ShareButtons); fr ya no está en el selector pero por
// las dudas cae a español si queda guardado en localStorage de antes.
interface LocalizedDescription {
  es: string;
  en: string;
  pt: string;
}

interface GameEntry {
  name: string;
  description: LocalizedDescription;
  url: string;
  preview: ReactNode;
}

function d(es: string, en: string, pt: string): LocalizedDescription {
  return { es, en, pt };
}

// Cartel del destacado (los nombres de juego no se traducen, pero esto sí).
const FEATURED_LABEL: Record<SupportedLanguage, string> = {
  es: "⭐ Juego de la semana",
  en: "⭐ Game of the week",
  pt: "⭐ Jogo da semana",
  fr: "⭐ Jeu de la semaine",
};

// Orden de prioridad del destacado: la rotación semanal recorre esta lista en
// este orden (no el orden de la grilla). Los primeros salen antes/más seguido
// en el arranque del ciclo.
const FEATURED_PRIORITY = [
  "Enroscado",
  "Encastralo",
  "Letris",
  "Imaginalo",
  "Viborealo",
  "Ensopalo",
  "Enganchalo",
  "Emojionado",
  "Tuttifrutalo",
  "Embocalo",
  "Minados",
];

// Índice del juego destacado, rotando una vez por semana. Es determinístico
// por fecha (mismo para todos los visitantes, sin backend): se calcula el
// número de semana desde un lunes ancla y se cicla por la cantidad de juegos.
function featuredWeeklyIndex(count: number, now: number = Date.now()): number {
  if (count <= 0) return 0;
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  // Ancla en el lunes 2026-11-09: así el ciclo arranca en el primero de la
  // lista de prioridad (Enroscado) esa semana y rota de a uno cada lunes.
  const anchor = Date.UTC(2026, 10, 9);
  const week = Math.floor((now - anchor) / WEEK_MS);
  return ((week % count) + count) % count;
}

// Los nombres (Imaginalo, Ensopalo, etc.) son marca propia, no se traducen.
// `scale` agranda el contenido interno de los previews con tamaño fijo en
// desktop (Ensopalo e Imaginalo ya escalan solos, por eso no lo reciben).
function buildGames(scale: number, lang: SupportedLanguage): GameEntry[] {
  return [
    {
      name: "Imaginalo",
      description: d(
        "Adiviná qué representa una imagen entre banderas, funkos, escudos, sombras, logos y muchas categorías más.",
        "Guess what an image represents — flags, funkos, crests, shadows, logos, and many more categories.",
        "Adivinhe o que uma imagem representa entre bandeiras, funkos, escudos, sombras, logos e muitas outras categorias.",
      ),
      url: "https://imaginaloapp.com?from=boludeando",
      preview: <ImaginaloCarousel lang={lang} />,
    },
    {
      name: "Ensopalo",
      description: d(
        "Buscá palabras ocultas —horizontal, vertical o en diagonal— en una sopa de letras nueva cada día.",
        "Find hidden words — horizontal, vertical, or diagonal — in a new word search every day.",
        "Encontre palavras escondidas — na horizontal, vertical ou diagonal — numa caça-palavras nova todo dia.",
      ),
      url: "https://ensopalo.com?from=boludeando",
      preview: <EnsopaloPreview lang={lang} />,
    },
    {
      name: "Letris",
      description: d(
        "Caen fichas de letras tipo Tetris y armás palabras conectando letras adyacentes.",
        "Letter tiles fall Tetris-style and you build words by connecting adjacent letters.",
        "Caem fichas de letras estilo Tetris e você forma palavras conectando letras vizinhas.",
      ),
      url: "https://letris.net?from=boludeando",
      preview: <LetrisPreview scale={scale} lang={lang} />,
    },
    {
      name: "Viborealo",
      description: d(
        "La viborita clásica: comé letras para sumarlas al cuerpo y formá palabras para hacerlas desaparecer y sumar puntos.",
        "The classic snake game: eat letters to add them to your body and form words to clear them and score points.",
        "A cobrinha clássica: coma letras para somá-las ao corpo e forme palavras para fazê-las desaparecer e somar pontos.",
      ),
      url: "https://viborealo.com?from=boludeando",
      preview: <ViborealoPreview scale={scale} lang={lang} />,
    },
    {
      name: "Enroscado",
      description: d(
        "Es un rosco tipo Pasapalabra: respondé una definición por cada letra del abecedario, contrarreloj.",
        "A word-ring challenge: answer one clue per letter of the alphabet, against the clock.",
        "Um desafio em roda de perguntas: responda uma definição para cada letra do alfabeto, contra o tempo.",
      ),
      url: "https://enroscado.com?from=boludeando",
      preview: <EnroscadoPreview scale={scale} />,
    },
    {
      name: "Enganchalo",
      description: d(
        "Encadená palabras: cada una empieza con la última sílaba de la anterior.",
        "Chain words together: each one starts with the last letter of the previous one.",
        "Encadeie palavras: cada uma começa com a última letra da anterior.",
      ),
      url: "https://enganchalo.com?from=boludeando",
      preview: <EnganchaloPreview scale={scale} lang={lang} />,
    },
    {
      name: "Emojionado",
      description: d(
        "Elegí una categoría de acertijos con emojis: encontrar el diferente, adivinar películas, banderas o qué representa cada uno.",
        "Pick an emoji-riddle category: spot the odd one out, guess the movie, the flag, or what each emoji represents.",
        "Escolha uma categoria de charadas com emojis: encontrar o diferente, adivinhar filmes, bandeiras ou o que cada um representa.",
      ),
      url: "https://emojionado.com?from=boludeando",
      preview: <EmojionadoPreview scale={scale} lang={lang} />,
    },
    {
      name: "Tuttifrutalo",
      description: d(
        "Elegís una letra y, contrarreloj, completás una palabra por cada categoría que empiece con esa letra.",
        "Pick a letter and, against the clock, complete a word for each category that starts with that letter.",
        "Escolha uma letra e, contra o tempo, complete uma palavra para cada categoria que comece com essa letra.",
      ),
      url: "https://tuttifrutalo.com?from=boludeando",
      preview: <TuttifrutaloPreview scale={scale} lang={lang} />,
    },
    {
      name: "Encastralo",
      description: d(
        "Arrastrá piezas a una grilla y recorré casillas contiguas para borrarlas: sumá 10, formá palabras, o juntá 3 frutas iguales — vos elegís cómo jugar.",
        "Drag pieces onto a grid and trace connected cells to clear them: add up to 10, spell words, or match 3 of the same fruit — you choose how to play.",
        "Arraste peças para uma grade e percorra casas conectadas para apagá-las: some até 10, forme palavras, ou junte 3 frutas iguais — você escolhe como jogar.",
      ),
      url: "https://encastralo.com?from=boludeando",
      preview: <EncastraloPreview scale={scale} lang={lang} />,
    },
    {
      name: "Embocalo",
      description: d(
        "Un bubble-shooter: apuntá y disparale a la grilla hexagonal con frutas, números o letras antes de que el techo te alcance.",
        "A bubble shooter: aim and shoot at the hexagonal grid with fruits, numbers, or letters before the ceiling reaches you.",
        "Um bubble-shooter: mire e atire na grade hexagonal com frutas, números ou letras antes que o teto te alcance.",
      ),
      url: "https://embocalo.com?from=boludeando",
      preview: <EmbocaloPreview scale={scale} />,
    },
    {
      name: "Minados",
      description: d(
        "Un buscaminas distinto: en vez de minas, se esconden letras. Encontrá las 4 pistas y adiviná la palabra final del día.",
        "A different kind of minesweeper: instead of mines, letters are hidden. Find all 4 clues and guess today's final word.",
        "Um campo minado diferente: em vez de minas, se escondem letras. Encontre as 4 pistas e adivinhe a palavra final do dia.",
      ),
      url: "https://minados.com?from=boludeando",
      preview: <MinadosPreview scale={scale} />,
    },
  ];
}

export default function Home() {
  const { t, currentLanguage } = useLanguage();
  // Media query fija (mismo corte que el breakpoint "md" de MUI) en vez de
  // theme.breakpoints.up("md"): esta app no tiene ThemeProvider, y useTheme()
  // creando el theme por default rompía el bundle de Vite.
  const isDesktop = useMediaQuery("(min-width:900px)");
  const games = buildGames(isDesktop ? 1.6 : 1, currentLanguage);
  const featuredName = FEATURED_PRIORITY[featuredWeeklyIndex(FEATURED_PRIORITY.length)];
  const foundIdx = games.findIndex((g) => g.name === featuredName);
  const featuredIdx = foundIdx >= 0 ? foundIdx : 0;
  const featured = games[featuredIdx];

  const cardHref = (game: GameEntry, campaign: string) =>
    `${game.url}&lang=${currentLanguage}&utm_source=boludeando&utm_medium=portal&utm_campaign=${campaign}&utm_content=${game.name.toLowerCase()}`;
  const description = (game: GameEntry) =>
    game.description[currentLanguage as keyof LocalizedDescription] ?? game.description.es;

  return (
    <Layout showFooter>
      <Box sx={{ width: "100%", px: { xs: 1.5, md: 2 }, pb: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        <LanguageSelector />

        <Typography
          variant="h1"
          sx={{
            color: "#fff",
            fontWeight: 700,
            letterSpacing: "2px",
            fontFamily: "Lobster, cursive",
            width: "100%",
            textAlign: "center",
            fontSize: { xs: "3.4rem", sm: "4rem", md: "4.6rem" },
            lineHeight: 1,
          }}
        >
          {t.appTitle}
        </Typography>

        <Typography
          variant="h6"
          sx={{
            color: "rgba(255, 255, 255, 0.64)",
            fontStyle: "italic",
            letterSpacing: "2px",
            width: "100%",
            textAlign: "center",
            fontSize: { xs: 16, md: 20 },
          }}
        >
          {t.tagline}
        </Typography>

        <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: { xs: 20, sm: 24 }, textAlign: "center" }}>
          {t.subtitle}
        </Typography>

        {/* Destacado de la semana: a todo el ancho arriba. En mobile el
            preview va cuadrado full-width; en desktop va al costado (cuadrado
            de alto limitado) para que el hero no quede enorme. Rota solo cada
            semana (ver featuredWeeklyIndex). */}
        <Box
          component="a"
          href={cardHref(featured, "featured")}
          onClick={() => track("select_game", { clicked_game: featured.name.toLowerCase(), position: 0 })}
          sx={{
            textDecoration: "none",
            borderRadius: 4,
            backgroundColor: "#fff",
            boxShadow: "0 8px 22px rgba(0,0,0,0.18)",
            p: { xs: 1.5, md: 2 },
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: { xs: 1, md: 2.5 },
            alignItems: { md: "center" },
            transition: "transform 0.15s ease",
            cursor: "pointer",
            "&:active": { transform: "scale(0.99)" },
          }}
        >
          <Box
            sx={{
              flexShrink: 0,
              width: { xs: "100%", md: 300 },
              borderRadius: 3,
              backgroundColor: "#f7f7f7",
              border: "1px solid #eee",
              aspectRatio: "1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 1.5,
              overflow: "hidden",
            }}
          >
            {featured.preview}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.85,
              flex: 1,
              minWidth: 0,
              textAlign: { xs: "center", md: "left" },
              alignItems: { xs: "center", md: "flex-start" },
            }}
          >
            <Box sx={{ backgroundColor: "#fff3cd", color: "#8a6d00", fontWeight: 800, fontSize: 12, px: 1.25, py: 0.4, borderRadius: 999 }}>
              {FEATURED_LABEL[currentLanguage] ?? FEATURED_LABEL.es}
            </Box>
            <Typography sx={{ fontFamily: "Lobster, cursive", color: "#e74c3c", fontSize: { xs: 30, md: 36 }, lineHeight: 1.05 }}>
              {featured.name}
            </Typography>
            <Typography sx={{ color: "#777", fontSize: { xs: 13, md: 14.5 }, lineHeight: 1.45 }}>
              {description(featured)}
            </Typography>
            <Box sx={{ borderRadius: 999, backgroundColor: "#e74c3c", color: "#fff", fontWeight: 700, fontSize: 14, px: 3, py: 0.9, mt: 0.5 }}>
              {t.playButton}
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25 }}>
          {games.map((game, position) => {
            if (position === featuredIdx) return null; // ya va arriba como destacado
            const gameSlug = game.name.toLowerCase();
            // UTMs para distinguir en GA4 de cada juego cuánto tráfico viene
            // específicamente del grid del hub (vs. directo, redes, etc.).
            const href = `${game.url}&lang=${currentLanguage}&utm_source=boludeando&utm_medium=portal&utm_campaign=grid&utm_content=${gameSlug}`;
            return (
            <Box
              key={game.name}
              component="a"
              href={href}
              onClick={() => track("select_game", { clicked_game: gameSlug, position })}
              sx={{
                // minWidth:0 es necesario porque este Box es un ítem de
                // grid (1fr 1fr): sin esto, el default de CSS Grid es que
                // un ítem nunca se achica más allá del ancho mínimo de su
                // contenido (texto largo sin cómo cortar, el preview, etc),
                // así que en pantallas angostas (ej. Galaxy Z Flip4
                // desplegado, mucho más angosto que un teléfono normal) la
                // grilla entera terminaba más ancha que la pantalla y la
                // segunda columna se iba afuera — no se veía en el Fold5
                // porque ahí sí sobraba ancho.
                minWidth: 0,
                textDecoration: "none",
                borderRadius: 4,
                backgroundColor: "#fff",
                display: "flex",
                flexDirection: "column",
                gap: 0.75,
                p: 1.25,
                boxShadow: "0 6px 16px rgba(0,0,0,0.14)",
                transition: "transform 0.15s ease",
                cursor: "pointer",
                "&:active": { transform: "scale(0.98)" },
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Lobster, cursive",
                  color: "#e74c3c",
                  fontSize: 19,
                  lineHeight: 1.15,
                  textAlign: "center",
                }}
              >
                {game.name}
              </Typography>

              <Box
                sx={{
                  borderRadius: 3,
                  backgroundColor: "#f7f7f7",
                  border: "1px solid #eee",
                  aspectRatio: "1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  p: 1,
                  overflow: "hidden",
                }}
              >
                {game.preview}
              </Box>

              <Typography sx={{ color: "#777", fontSize: 11, lineHeight: 1.35, flex: 1 }}>
                {game.description[currentLanguage as keyof LocalizedDescription] ?? game.description.es}
              </Typography>

              <Box
                sx={{
                  alignSelf: "center",
                  borderRadius: 999,
                  backgroundColor: "#e74c3c",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 12,
                  px: 2,
                  py: 0.7,
                  mt: 0.25,
                }}
              >
                {t.playButton}
              </Box>
            </Box>
            );
          })}
        </Box>

        <Typography
          sx={{
            color: "rgba(255, 255, 255, 0.85)",
            fontSize: { xs: 13, sm: 14 },
            lineHeight: 1.6,
            textAlign: "center",
            maxWidth: 640,
            mx: "auto",
          }}
        >
          {t.manifesto}
        </Typography>

        {/* Banner fijo "anunciá acá" — no es un ad_slot real, nunca se
            reemplaza por una campaña comprada. Siempre hay un lugar visible
            para que alguien descubra que puede anunciar en la hub, incluso
            si todos los slots de verdad de los juegos ya están vendidos
            (2026-10-09). Doble, con los 3 precios reales (2026-10-10). */}
        <HubAdPromoBanner locale={currentLanguage} />
        <ShareButtons locale={currentLanguage} />
      </Box>
    </Layout>
  );
}
