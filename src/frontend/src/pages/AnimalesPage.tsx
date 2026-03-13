import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import RewardOverlay from "../components/RewardOverlay";
import { useProgress, useSaveProgress } from "../hooks/useQueries";
import { speak } from "../utils/useSpeech";

const ANIMALS = [
  { name: "Perro", emoji: "🐕", sound: "guau guau" },
  { name: "Gato", emoji: "🐈", sound: "miau miau" },
  { name: "Vaca", emoji: "🐄", sound: "muuu muuu" },
  { name: "Pato", emoji: "🦆", sound: "cuac cuac" },
  { name: "Rana", emoji: "🐸", sound: "croac croac" },
  { name: "Elefante", emoji: "🐘", sound: "poooo" },
  { name: "León", emoji: "🦁", sound: "roaaaar" },
  { name: "Caballo", emoji: "🐴", sound: "iiiih iiiih" },
  { name: "Oveja", emoji: "🐑", sound: "beee beee" },
  { name: "Cerdo", emoji: "🐷", sound: "oink oink" },
  { name: "Gallina", emoji: "🐔", sound: "co co co" },
  { name: "Pájaro", emoji: "🐦", sound: "pío pío" },
];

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
  "#FF6B6B",
  "#6BCB77",
];

export default function AnimalesPage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const saveProgress = useSaveProgress();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showReward, setShowReward] = useState(false);

  const handleAnimalTap = (animal: (typeof ANIMALS)[0], index: number) => {
    speak(`${animal.name}... ${animal.sound}`);
    setActiveIndex(index);
    setTimeout(() => setActiveIndex(null), 500);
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
      lastCompleted: "animales",
      colors: activities.colors,
      letters: activities.letters,
      words: activities.words,
    });
    setShowReward(true);
  };

  return (
    <main
      data-ocid="animales.page"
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
          data-ocid="animales.back.button"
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
          🐾 ¡Conoce los Animales!
        </h1>
        <p
          className="text-lg mt-2 font-medium"
          style={{ color: "oklch(0.5 0.04 50)" }}
        >
          Toca un animal para escuchar su nombre y sonido
        </p>
      </motion.div>

      <div className="w-full max-w-lg grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        {ANIMALS.map((animal, i) => (
          <motion.button
            key={animal.name}
            type="button"
            data-ocid={`animales.item.${i + 1}`}
            className="rounded-3xl shadow-tile flex flex-col items-center justify-center font-black transition-transform gap-1 py-4"
            style={{
              backgroundColor: TILE_COLORS[i % TILE_COLORS.length],
              color: "#fff",
              minHeight: "110px",
              transform: activeIndex === i ? "scale(0.9)" : "scale(1)",
            }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            whileTap={{ scale: 0.88 }}
            onClick={() => handleAnimalTap(animal, i)}
          >
            <span className="text-5xl leading-none">{animal.emoji}</span>
            <span className="text-base font-black mt-1">{animal.name}</span>
            <span className="text-xs font-medium opacity-80">
              {animal.sound}
            </span>
          </motion.button>
        ))}
      </div>

      <motion.button
        type="button"
        data-ocid="animales.done.button"
        className="w-full max-w-lg rounded-4xl py-5 text-2xl font-black text-white shadow-card transition-transform active:scale-95"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.7 0.2 25), oklch(0.62 0.22 10))",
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
