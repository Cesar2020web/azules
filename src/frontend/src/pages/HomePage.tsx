import { useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useProgress } from "../hooks/useQueries";

export default function HomePage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const totalStars = Number(progress?.totalStars ?? 0);

  const games = [
    {
      id: "colors",
      emoji: "🎨",
      label: "Colores",
      path: "/colores",
      bg: "linear-gradient(135deg, oklch(0.72 0.18 38), oklch(0.65 0.2 55))",
      ocid: "home.colors.button",
    },
    {
      id: "letters",
      emoji: "🔤",
      label: "Letras",
      path: "/letras",
      bg: "linear-gradient(135deg, oklch(0.62 0.18 255), oklch(0.55 0.2 280))",
      ocid: "home.letters.button",
    },
    {
      id: "words",
      emoji: "📝",
      label: "Palabras",
      path: "/palabras",
      bg: "linear-gradient(135deg, oklch(0.68 0.18 150), oklch(0.58 0.2 170))",
      ocid: "home.words.button",
    },
    {
      id: "animales",
      emoji: "🐾",
      label: "Animales",
      path: "/animales",
      bg: "linear-gradient(135deg, oklch(0.7 0.2 25), oklch(0.62 0.22 10))",
      ocid: "home.animales.button",
    },
    {
      id: "trazar",
      emoji: "✏️",
      label: "Trazar Letras",
      path: "/trazar",
      bg: "linear-gradient(135deg, oklch(0.65 0.18 310), oklch(0.56 0.22 330))",
      ocid: "home.trazar.button",
    },
  ];

  return (
    <main
      data-ocid="home.page"
      className="min-h-screen flex flex-col items-center px-4 py-8"
    >
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1
          className="font-display text-5xl md:text-6xl font-black mb-2"
          style={{ color: "oklch(0.3 0.08 38)" }}
        >
          Azules 🔵
        </h1>
        <p
          className="text-xl font-medium"
          style={{ color: "oklch(0.5 0.05 38)" }}
        >
          ¡Aprende con colores, letras, animales y más!
        </p>
      </motion.div>

      <motion.div
        className="mb-10 flex items-center gap-3 bg-white rounded-4xl px-8 py-4 shadow-card"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <span className="text-4xl animate-float">⭐</span>
        <div>
          <p
            className="text-sm font-semibold"
            style={{ color: "oklch(0.55 0.04 50)" }}
          >
            Mis Estrellas
          </p>
          <p
            className="text-4xl font-black"
            style={{ color: "oklch(0.6 0.2 60)" }}
          >
            {totalStars}
          </p>
        </div>
      </motion.div>

      <div className="w-full max-w-md flex flex-col gap-5">
        {games.map((game, i) => (
          <motion.button
            key={game.id}
            type="button"
            data-ocid={game.ocid}
            className="w-full rounded-4xl shadow-card flex items-center gap-6 px-8 py-6 text-left active:scale-95 transition-transform"
            style={{ background: game.bg }}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate({ to: game.path })}
          >
            <span className="text-6xl">{game.emoji}</span>
            <span className="text-3xl font-black text-white tracking-wide">
              {game.label}
            </span>
          </motion.button>
        ))}
      </div>

      <footer
        className="mt-auto pt-12 text-center text-sm"
        style={{ color: "oklch(0.6 0.02 50)" }}
      >
        © {new Date().getFullYear()}. Hecho con ❤️ usando{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="underline hover:opacity-80"
        >
          caffeine.ai
        </a>
      </footer>
    </main>
  );
}
