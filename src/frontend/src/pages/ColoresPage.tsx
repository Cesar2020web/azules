import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import RewardOverlay from "../components/RewardOverlay";
import { useProgress, useSaveProgress } from "../hooks/useQueries";
import { speak } from "../utils/useSpeech";

const COLORS = [
  { name: "Rojo", bg: "#E53935", text: "#fff" },
  { name: "Azul", bg: "#1E88E5", text: "#fff" },
  { name: "Amarillo", bg: "#FDD835", text: "#333" },
  { name: "Verde", bg: "#43A047", text: "#fff" },
  { name: "Naranja", bg: "#FB8C00", text: "#fff" },
  { name: "Morado", bg: "#8E24AA", text: "#fff" },
  { name: "Rosa", bg: "#EC407A", text: "#fff" },
  { name: "Blanco", bg: "#FFFFFF", text: "#333", border: true },
];

export default function ColoresPage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const saveProgress = useSaveProgress();
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);
  const [showReward, setShowReward] = useState(false);

  const handleColorTap = (name: string, index: number) => {
    speak(name);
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
      lastCompleted: "colors",
      colors: true,
      letters: activities.letters,
      words: activities.words,
    });
    setShowReward(true);
  };

  return (
    <main
      data-ocid="colors.page"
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
          🎨 ¡Aprende los Colores!
        </h1>
        <p
          className="text-lg mt-2 font-medium"
          style={{ color: "oklch(0.5 0.04 50)" }}
        >
          Toca un color para escuchar su nombre
        </p>
      </motion.div>

      <div className="w-full max-w-lg grid grid-cols-2 gap-4 mb-8">
        {COLORS.map((color, i) => (
          <motion.button
            key={color.name}
            type="button"
            data-ocid={`colors.item.${i + 1}`}
            className="rounded-4xl shadow-tile flex items-center justify-center font-black text-2xl transition-transform"
            style={{
              backgroundColor: color.bg,
              color: color.text,
              height: "100px",
              border: color.border ? "3px solid #ddd" : "none",
              animation: poppedIndex === i ? "tile-pop 0.35s ease" : "none",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.07 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => handleColorTap(color.name, i)}
          >
            {color.name}
          </motion.button>
        ))}
      </div>

      <motion.button
        type="button"
        data-ocid="colors.next.button"
        className="w-full max-w-lg rounded-4xl py-5 text-2xl font-black text-white shadow-card transition-transform active:scale-95"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.72 0.18 38), oklch(0.65 0.2 55))",
        }}
        whileTap={{ scale: 0.97 }}
        onClick={handleFinish}
        disabled={saveProgress.isPending}
      >
        {saveProgress.isPending ? "Guardando..." : "¡Siguiente! ⭐"}
      </motion.button>
    </main>
  );
}
