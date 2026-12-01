import { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Timer,
} from 'lucide-react';
import { CATEGORY_META, Exercise } from '../data/exercises';
import { playChime } from '../utils/sound';

interface ExercisePlayerProps {
  exercises: Exercise[];
  initialIndex: number;
  completedNumbers: number[];
  onToggleComplete: (exerciseNumber: number) => void;
  onClose: () => void;
}

export function ExercisePlayer({
  exercises,
  initialIndex,
  completedNumbers,
  onToggleComplete,
  onClose,
}: ExercisePlayerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const exercise = exercises[index];
  const meta = CATEGORY_META[exercise.category];
  const isCompleted = completedNumbers.includes(exercise.number);

  // Hold timer state
  const defaultSeconds = exercise.holdSeconds ?? 0;
  const [secondsLeft, setSecondsLeft] = useState(defaultSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(exercise.holdSeconds ?? 0);
    setTimerRunning(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [exercise.number, exercise.holdSeconds]);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      playChime('done');
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          playChime('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const handleCompleteAndNext = () => {
    if (!isCompleted) {
      onToggleComplete(exercise.number);
    }
    if (index < exercises.length - 1) {
      setIndex((i) => i + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col safe-top safe-bottom">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80">
        <button
          type="button"
          onClick={onClose}
          className="p-2 -ml-2 rounded-xl text-slate-300 hover:bg-slate-800 active:scale-95 transition"
          aria-label="Cerrar"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center">
          <span className="text-xs font-semibold text-slate-400">
            Ejercicio {index + 1} de {exercises.length}
          </span>
          <div className="w-32 h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-teal-400 transition-all duration-300"
              style={{ width: `${((index + 1) / exercises.length) * 100}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="p-2 -mr-2 rounded-xl text-slate-300 hover:bg-slate-800 active:scale-95 transition"
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-teal-400" />}
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Video container */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 aspect-video shadow-lg">
          <video
            ref={videoRef}
            key={exercise.videoSrc}
            src={exercise.videoSrc}
            autoPlay
            loop
            muted={muted}
            playsInline
            controls
            className="w-full h-full object-contain bg-black"
          />
        </div>

        {/* Title & Badges */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            {exercise.sets && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-200">
                {exercise.sets} Series
              </span>
            )}
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-200">
              {exercise.reps}
            </span>
            {exercise.holdLabel && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                {exercise.holdLabel}
              </span>
            )}
          </div>

          <h2 className="text-xl font-bold text-white leading-snug">
            {exercise.number}. {exercise.title}
          </h2>
        </div>

        {/* Built-in Hold Timer (when exercise has holdSeconds) */}
        {exercise.holdSeconds && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center">
                <Timer className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">
                  Temporizador de sostén
                </p>
                <p className="text-2xl font-bold tabular-nums text-white">
                  {secondsLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(exercise.holdSeconds ?? 0);
                }}
                className="p-3 rounded-xl bg-slate-800 text-slate-300 active:scale-95 transition"
                aria-label="Reiniciar temporizador"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(exercise.holdSeconds ?? 0);
                  setTimerRunning((r) => !r);
                }}
                className="px-4 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold flex items-center gap-1.5 active:scale-95 transition"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" /> Pausar
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Iniciar
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Indicaciones
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {exercise.instructions}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="px-4 py-3 border-t border-slate-800/80 bg-slate-950/95 backdrop-blur flex items-center gap-2">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 disabled:opacity-30 active:scale-95 transition"
          aria-label="Anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onToggleComplete(exercise.number)}
          className={`p-3.5 rounded-2xl border flex items-center justify-center active:scale-95 transition ${
            isCompleted
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-900 border-slate-800 text-slate-300'
          }`}
          aria-label="Marcar completado"
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleCompleteAndNext}
          className="flex-1 py-3.5 px-4 rounded-2xl bg-teal-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition"
        >
          {index < exercises.length - 1 ? (
            <>
              Completar y siguiente <ChevronRight className="w-4 h-4" />
            </>
          ) : (
            <>
              Finalizar rutina <CheckCircle2 className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
