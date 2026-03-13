import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import RewardOverlay from "../components/RewardOverlay";
import { useProgress, useSaveProgress } from "../hooks/useQueries";
import { speak } from "../utils/useSpeech";

const LETTER_EXAMPLES: Record<string, string> = {
  A: "Avión",
  B: "Barco",
  C: "Casa",
  D: "Delfín",
  E: "Elefante",
  F: "Fresa",
  G: "Gato",
  H: "Helado",
  I: "Iglú",
  J: "Jirafa",
  K: "Koala",
  L: "León",
  M: "Manzana",
  N: "Nube",
  Ñ: "Ñoño",
  O: "Oso",
  P: "Perro",
  Q: "Queso",
  R: "Rana",
  S: "Sol",
  T: "Tren",
  U: "Uva",
  V: "Vaca",
  W: "Waffle",
  X: "Xilófono",
  Y: "Yate",
  Z: "Zapato",
};

const TILE_COLORS = [
  "#FF6B6B",
  "#FFD93D",
  "#6BCB77",
  "#4D96FF",
  "#FF922B",
  "#CC5DE8",
  "#F06595",
  "#20C997",
  "#74C0FC",
  "#FFA94D",
];

const LETTERS = Object.keys(LETTER_EXAMPLES);

export default function LetrasPage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const saveProgress = useSaveProgress();
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);
  const [showReward, setShowReward] = useState(false);

  const handleLetterTap = (letter: string, index: number) => {
    speak(letter);
    setPoppedIndex(index);
    setTimeout(() => setPoppedIndex(null), 400);
  };

  const handleFinish = async () => {
    const currentStars = Number(progress?.totalStars ?? 0);
    const activities = progress?.activities ?? {
      colors: false,
      letters: false,
      words: false,
    };
    await saveProgress.mutateAsync({
      totalStars: BigInt(currentStars + 1),
      lastCompleted: "letters",
      colors: activities.colors,
      letters: true,
      words: activities.words,
    });
    setShowReward(true);
  };

  return (
    <main
      data-ocid="letters.page"
      className="min-h-screen flex flex-col items-center px-4 py-8"
    >
      <AnimatePresence>
        {showReward && (
          <RewardOverlay stars={1} onDismiss={() => navigate({ to: "/" })} />
        )}
      </AnimatePresence>

      <motion.div
        className="text-center mb-8"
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
          🔤 ¡Aprende las Letras!
        </h1>
        <p
          className="text-lg mt-2 font-medium"
          style={{ color: "oklch(0.5 0.04 50)" }}
        >
          Toca una letra para escucharla
        </p>
      </motion.div>

      <div className="w-full max-w-lg grid grid-cols-3 sm:grid-cols-4 gap-3 mb-8">
        {LETTERS.map((letter, i) => (
          <motion.button
            key={letter}
            type="button"
            data-ocid={`letters.item.${i + 1}`}
            className="rounded-3xl shadow-tile flex flex-col items-center justify-center font-black transition-transform"
            style={{
              backgroundColor: TILE_COLORS[i % TILE_COLORS.length],
              color: "#fff",
              height: "90px",
              animation: poppedIndex === i ? "tile-pop 0.35s ease" : "none",
            }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleLetterTap(letter, i)}
          >
            <span className="text-3xl leading-none">{letter}</span>
            <span className="text-[11px] font-semibold mt-1 opacity-90">
              {LETTER_EXAMPLES[letter]}
            </span>
          </motion.button>
        ))}
      </div>

      <motion.button
        type="button"
        data-ocid="letters.done.button"
        className="w-full max-w-lg rounded-4xl py-5 text-2xl font-black text-white shadow-card transition-transform active:scale-95"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.62 0.18 255), oklch(0.55 0.2 280))",
        }}
        whileTap={{ scale: 0.97 }}
        onClick={handleFinish}
        disabled={saveProgress.isPending}
      >
        {saveProgress.isPending ? "Guardando..." : "¡Listo! ⭐"}
      </motion.button>
    </main>
  );
}
