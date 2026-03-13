import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import RewardOverlay from "../components/RewardOverlay";
import { useProgress, useSaveProgress } from "../hooks/useQueries";
import { speak } from "../utils/useSpeech";

const WORDS = [
  { word: "GATO", emoji: "🐱" },
  { word: "PERRO", emoji: "🐶" },
  { word: "CASA", emoji: "🏠" },
  { word: "ARBOL", emoji: "🌳" },
  { word: "SOL", emoji: "☀️" },
];

const TILE_COLORS = [
  "#FF6B6B",
  "#4D96FF",
  "#FFD93D",
  "#6BCB77",
  "#FF922B",
  "#CC5DE8",
  "#F06595",
  "#20C997",
];

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface LetterTile {
  id: number;
  letter: string;
  color: string;
}

function buildTiles(word: string): LetterTile[] {
  const tiles = word.split("").map((letter, i) => ({
    id: i,
    letter,
    color: TILE_COLORS[i % TILE_COLORS.length],
  }));
  return shuffleArray(tiles);
}

export default function PalabrasPage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const saveProgress = useSaveProgress();

  const [wordIndex, setWordIndex] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>(() =>
    buildTiles(WORDS[0].word),
  );
  const [selected, setSelected] = useState<LetterTile[]>([]);
  const [correctIndexes, setCorrectIndexes] = useState<Set<number>>(new Set());
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [wordComplete, setWordComplete] = useState(false);
  const [showReward, setShowReward] = useState(false);

  const currentWord = WORDS[wordIndex];

  const handleTileTap = useCallback(
    (tile: LetterTile) => {
      if (correctIndexes.has(tile.id) || selected.some((s) => s.id === tile.id))
        return;

      const nextSelected = [...selected, tile];
      const expectedLetter = currentWord.word[selected.length];

      if (tile.letter === expectedLetter) {
        speak(tile.letter);
        const newCorrect = new Set(correctIndexes);
        newCorrect.add(tile.id);
        setCorrectIndexes(newCorrect);
        setSelected(nextSelected);

        if (nextSelected.length === currentWord.word.length) {
          setWordComplete(true);
          setTimeout(() => speak(currentWord.word.toLowerCase()), 500);
        }
      } else {
        setWrongId(tile.id);
        setTimeout(() => setWrongId(null), 500);
      }
    },
    [selected, correctIndexes, currentWord],
  );

  const handleNext = useCallback(async () => {
    const next = wordIndex + 1;
    if (next >= WORDS.length) {
      const currentStars = Number(progress?.totalStars ?? 0);
      const activities = progress?.activities ?? {
        colors: false,
        letters: false,
        words: false,
      };
      await saveProgress.mutateAsync({
        totalStars: BigInt(currentStars + 3),
        lastCompleted: "words",
        colors: activities.colors,
        letters: activities.letters,
        words: true,
      });
      setShowReward(true);
    } else {
      setWordIndex(next);
      setTiles(buildTiles(WORDS[next].word));
      setSelected([]);
      setCorrectIndexes(new Set());
      setWordComplete(false);
    }
  }, [wordIndex, progress, saveProgress]);

  return (
    <main
      data-ocid="words.page"
      className="min-h-screen flex flex-col items-center px-4 py-8"
    >
      <AnimatePresence>
        {showReward && (
          <RewardOverlay
            stars={3}
            message="¡Completaste todas las palabras! ¡3 estrellas!"
            onDismiss={() => navigate({ to: "/" })}
          />
        )}
      </AnimatePresence>

      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="mb-4 text-2xl font-bold px-4 py-2 rounded-2xl bg-white shadow-tile inline-flex items-center gap-2"
          style={{ color: "oklch(0.4 0.05 38)" }}
        >
          ← Inicio
        </button>
        <h1
          className="font-display text-4xl md:text-5xl font-black"
          style={{ color: "oklch(0.3 0.08 38)" }}
        >
          📝 ¡Forma la Palabra!
        </h1>
        <p
          className="text-lg mt-2 font-medium"
          style={{ color: "oklch(0.5 0.04 50)" }}
        >
          Palabra {wordIndex + 1} de {WORDS.length}
        </p>
      </motion.div>

      <div className="flex gap-3 mb-8">
        {WORDS.map((w, i) => (
          <div
            key={w.word}
            className="w-4 h-4 rounded-full transition-all"
            style={{
              backgroundColor:
                i < wordIndex
                  ? "#6BCB77"
                  : i === wordIndex
                    ? "#FF922B"
                    : "#ddd",
              transform: i === wordIndex ? "scale(1.3)" : "scale(1)",
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={wordIndex}
          className="text-9xl mb-6 animate-float"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
        >
          {currentWord.emoji}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-3 mb-8">
        {currentWord.word.split("").map((letter, i) => {
          const filled = selected[i];
          const isCorrect = filled && filled.letter === letter;
          return (
            <motion.div
              key={`slot-${i}-${letter}`}
              className="w-14 h-14 rounded-2xl border-4 flex items-center justify-center font-black text-2xl"
              style={{
                borderColor: isCorrect ? "#6BCB77" : "#ddd",
                backgroundColor: isCorrect ? "#d4f7dc" : "#fff",
                color: isCorrect ? "#2D6A4F" : "#333",
              }}
              animate={isCorrect ? { scale: [1, 1.2, 1] } : {}}
            >
              {isCorrect ? filled.letter : ""}
            </motion.div>
          );
        })}
      </div>

      {!wordComplete && (
        <div className="flex flex-wrap gap-3 justify-center max-w-sm mb-8">
          {tiles.map((tile, i) => {
            const isUsed = correctIndexes.has(tile.id);
            const isWrong = wrongId === tile.id;
            const ocidIndex = Math.min(i + 1, 8);
            return (
              <motion.button
                key={tile.id}
                type="button"
                data-ocid={`words.letter.button.${ocidIndex}`}
                className="w-16 h-16 rounded-3xl shadow-tile font-black text-2xl text-white transition-opacity"
                style={{
                  backgroundColor: isUsed
                    ? "#ccc"
                    : isWrong
                      ? "#FF6B6B"
                      : tile.color,
                  opacity: isUsed ? 0.4 : 1,
                  border: isWrong ? "3px solid #c0392b" : "none",
                }}
                disabled={isUsed}
                whileTap={!isUsed ? { scale: 0.88 } : {}}
                animate={isWrong ? { x: [-6, 6, -4, 4, 0] } : {}}
                transition={{ duration: 0.3 }}
                onClick={() => handleTileTap(tile)}
              >
                {tile.letter}
              </motion.button>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {wordComplete && (
          <motion.div
            className="flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-3xl font-black" style={{ color: "#2D6A4F" }}>
              ¡Correcto! ⭐
            </p>
            <motion.button
              type="button"
              data-ocid="words.next.button"
              className="rounded-4xl px-10 py-5 text-2xl font-black text-white shadow-card"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.68 0.18 150), oklch(0.58 0.2 170))",
              }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              disabled={saveProgress.isPending}
            >
              {wordIndex + 1 >= WORDS.length
                ? saveProgress.isPending
                  ? "Guardando..."
                  : "¡Terminar! 🎉"
                : "Siguiente →"}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
