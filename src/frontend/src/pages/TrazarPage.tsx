import { useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import RewardOverlay from "../components/RewardOverlay";
import { useProgress, useSaveProgress } from "../hooks/useQueries";
import { speak } from "../utils/useSpeech";

const LETTERS = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "Ñ",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

const LETTER_NAMES: Record<string, string> = {
  A: "A de Avión",
  B: "B de Barco",
  C: "C de Casa",
  D: "D de Delfín",
  E: "E de Elefante",
  F: "F de Fresa",
  G: "G de Gato",
  H: "H de Helado",
  I: "I de Iglú",
  J: "J de Jirafa",
  K: "K de Koala",
  L: "L de León",
  M: "M de Manzana",
  N: "N de Nube",
  Ñ: "Eñe de Ñoño",
  O: "O de Oso",
  P: "P de Perro",
  Q: "Q de Queso",
  R: "R de Rana",
  S: "S de Sol",
  T: "T de Tren",
  U: "U de Uva",
  V: "V de Vaca",
  W: "W de Waffle",
  X: "X de Xilófono",
  Y: "Y de Yate",
  Z: "Z de Zapato",
};

function getCanvasPos(
  canvas: HTMLCanvasElement,
  e: { clientX: number; clientY: number },
) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

export default function TrazarPage() {
  const navigate = useNavigate();
  const { data: progress } = useProgress();
  const saveProgress = useSaveProgress();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const [letterIndex, setLetterIndex] = useState(0);
  const [showReward, setShowReward] = useState(false);

  const currentLetter = LETTERS[letterIndex];

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const speakLetter = useCallback((letter: string) => {
    speak(LETTER_NAMES[letter] ?? letter);
  }, []);

  useEffect(() => {
    speakLetter(currentLetter);
  }, [currentLetter, speakLetter]);

  const startDraw = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    isDrawing.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const continueDraw = useCallback((x: number, y: number) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  }, []);

  const stopDraw = useCallback(() => {
    isDrawing.current = false;
  }, []);

  const onMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pos = getCanvasPos(canvas, e.nativeEvent);
      startDraw(pos.x, pos.y);
    },
    [startDraw],
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pos = getCanvasPos(canvas, e.nativeEvent);
      continueDraw(pos.x, pos.y);
    },
    [continueDraw],
  );

  const onMouseUp = useCallback(() => stopDraw(), [stopDraw]);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const touch = e.touches[0];
      const pos = getCanvasPos(canvas, touch);
      startDraw(pos.x, pos.y);
    },
    [startDraw],
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const touch = e.touches[0];
      const pos = getCanvasPos(canvas, touch);
      continueDraw(pos.x, pos.y);
    },
    [continueDraw],
  );

  const onTouchEnd = useCallback(() => stopDraw(), [stopDraw]);

  const handleNext = () => {
    if (letterIndex < LETTERS.length - 1) {
      setLetterIndex((prev) => prev + 1);
      clearCanvas();
    }
  };

  const handlePrev = () => {
    if (letterIndex > 0) {
      setLetterIndex((prev) => prev - 1);
      clearCanvas();
    }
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
      lastCompleted: "trazar",
      colors: activities.colors,
      letters: activities.letters,
      words: activities.words,
    });
    setShowReward(true);
  };

  return (
    <main
      data-ocid="trazar.page"
      className="min-h-screen flex flex-col items-center px-4 py-8"
    >
      <AnimatePresence>
        {showReward && (
          <RewardOverlay stars={1} onDismiss={() => navigate({ to: "/" })} />
        )}
      </AnimatePresence>

      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          type="button"
          data-ocid="trazar.back.button"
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
          ✏️ ¡Traza las Letras!
        </h1>
        <p
          className="text-lg mt-2 font-medium"
          style={{ color: "oklch(0.5 0.04 50)" }}
        >
          Dibuja la letra con tu dedo
        </p>
      </motion.div>

      <motion.div
        key={letterIndex}
        className="mb-4 flex items-center gap-4"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <div className="bg-white rounded-3xl px-6 py-3 shadow-card text-center">
          <p
            className="text-5xl font-black leading-none"
            style={{ color: "oklch(0.5 0.22 270)" }}
          >
            {currentLetter}
          </p>
          <p
            className="text-sm font-semibold mt-1"
            style={{ color: "oklch(0.55 0.04 50)" }}
          >
            {letterIndex + 1} de {LETTERS.length}
          </p>
        </div>
        <div className="text-left">
          <p
            className="text-base font-semibold"
            style={{ color: "oklch(0.45 0.06 50)" }}
          >
            {LETTER_NAMES[currentLetter]}
          </p>
          <button
            type="button"
            data-ocid="trazar.speak.button"
            className="mt-1 text-sm px-3 py-1 rounded-xl bg-white shadow-tile font-bold"
            style={{ color: "oklch(0.5 0.18 255)" }}
            onClick={() => speakLetter(currentLetter)}
          >
            🔊 Escuchar
          </button>
        </div>
      </motion.div>

      <div className="relative w-full max-w-md mb-6">
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          style={{ zIndex: 0 }}
        >
          <span
            style={{
              fontSize: "clamp(180px, 45vw, 260px)",
              fontWeight: 900,
              color: "oklch(0.85 0.1 255 / 0.25)",
              lineHeight: 1,
              userSelect: "none",
              fontFamily: "Bricolage Grotesque, sans-serif",
            }}
          >
            {currentLetter}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          data-ocid="trazar.canvas_target"
          width={480}
          height={340}
          className="w-full rounded-3xl bg-white shadow-card border-4 cursor-crosshair touch-none"
          style={{
            borderColor: "oklch(0.75 0.15 255)",
            position: "relative",
            zIndex: 1,
            background: "rgba(255,255,255,0.92)",
          }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        />
      </div>

      <div className="w-full max-w-md flex gap-3 mb-4">
        <button
          type="button"
          data-ocid="trazar.prev.button"
          className="flex-1 rounded-3xl py-4 text-xl font-black text-white shadow-card transition-transform active:scale-95"
          style={{
            background:
              letterIndex === 0
                ? "oklch(0.8 0.04 50)"
                : "linear-gradient(135deg, oklch(0.6 0.15 200), oklch(0.52 0.18 220))",
          }}
          onClick={handlePrev}
          disabled={letterIndex === 0}
        >
          ← Anterior
        </button>
        <button
          type="button"
          data-ocid="trazar.clear.button"
          className="flex-1 rounded-3xl py-4 text-xl font-black text-white shadow-card transition-transform active:scale-95"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.65 0.18 30), oklch(0.58 0.2 15))",
          }}
          onClick={clearCanvas}
        >
          Borrar 🗑️
        </button>
        <button
          type="button"
          data-ocid="trazar.next.button"
          className="flex-1 rounded-3xl py-4 text-xl font-black text-white shadow-card transition-transform active:scale-95"
          style={{
            background:
              letterIndex === LETTERS.length - 1
                ? "oklch(0.8 0.04 50)"
                : "linear-gradient(135deg, oklch(0.62 0.18 255), oklch(0.55 0.2 280))",
          }}
          onClick={handleNext}
          disabled={letterIndex === LETTERS.length - 1}
        >
          Siguiente ➡️
        </button>
      </div>

      <motion.button
        type="button"
        data-ocid="trazar.done.button"
        className="w-full max-w-md rounded-4xl py-5 text-2xl font-black text-white shadow-card transition-transform active:scale-95"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.65 0.18 310), oklch(0.56 0.22 330))",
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
