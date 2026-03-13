import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface RewardOverlayProps {
  stars: number;
  message?: string;
  onDismiss: () => void;
}

const CONFETTI_COLORS = [
  "#FF6B6B",
  "#FFD93D",
  "#6BCB77",
  "#4D96FF",
  "#FF922B",
  "#CC5DE8",
  "#F06595",
];

function generateConfetti() {
  return Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    duration: 1.5 + Math.random() * 2,
    delay: Math.random() * 1.5,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 8 + Math.random() * 10,
    rotate: Math.random() * 360,
  }));
}

const STAR_KEYS = ["star-1", "star-2", "star-3", "star-4", "star-5"];

export default function RewardOverlay({
  stars,
  message,
  onDismiss,
}: RewardOverlayProps) {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confetti = useRef(generateConfetti()).current;

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 400);
    }, 3000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onDismiss]);

  const handleClick = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
    setTimeout(onDismiss, 400);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-ocid="reward.modal"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center cursor-pointer"
          style={{ background: "rgba(255, 220, 100, 0.92)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClick}
        >
          {confetti.map((c) => (
            <div
              key={c.id}
              className="confetti-piece"
              style={{
                left: `${c.left}%`,
                top: "-20px",
                backgroundColor: c.color,
                width: c.size,
                height: c.size,
                borderRadius: c.id % 3 === 0 ? "50%" : "2px",
                transform: `rotate(${c.rotate}deg)`,
                animationDuration: `${c.duration}s`,
                animationDelay: `${c.delay}s`,
              }}
            />
          ))}

          <motion.div
            className="flex flex-col items-center gap-6 px-8 text-center"
            initial={{ scale: 0.5, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <motion.img
              src="/assets/generated/star-reward-transparent.dim_200x200.png"
              alt="Estrella"
              className="w-36 h-36 drop-shadow-2xl"
              animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.1, 1] }}
              transition={{
                duration: 1.2,
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 0.5,
              }}
            />

            <div className="bg-white rounded-4xl px-8 py-6 shadow-card">
              <p
                className="text-5xl font-bold mb-2"
                style={{ color: "#FF6B35" }}
              >
                ¡Muy bien!
              </p>
              <p className="text-3xl font-bold" style={{ color: "#2D6A4F" }}>
                {message ??
                  `¡Ganaste ${stars} ${stars === 1 ? "estrella" : "estrellas"}!`}
              </p>
              <div className="flex justify-center gap-2 mt-3">
                {STAR_KEYS.slice(0, stars).map((key, i) => (
                  <span
                    key={key}
                    className="text-4xl animate-bounce-in"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>

            <p className="text-lg text-foreground/70 font-medium mt-2">
              Toca para continuar
            </p>
          </motion.div>

          <button
            type="button"
            data-ocid="reward.close.button"
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/80 flex items-center justify-center text-2xl shadow-tile"
            onClick={handleClick}
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
