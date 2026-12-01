import { useEffect, useState } from 'react';
import { Flame, Play, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { playChime } from '../utils/sound';

interface PainReliefCardProps {
  onOpenSelfMassage: () => void;
}

const FIFTEEN_MIN = 15 * 60;

export function PainReliefCard({ onOpenSelfMassage }: PainReliefCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [seconds, setSeconds] = useState(FIFTEEN_MIN);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          playChime('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  return (
    <div className="rounded-2xl bg-gradient-to-br from-rose-950/50 to-slate-900 border border-rose-500/25 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left active:bg-rose-950/30 transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
            <Flame className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-rose-100">
              ¿Dolor o tensión hoy?
            </p>
            <p className="text-xs text-rose-300/75">
              Calor local 15 min + crema tópica + automasaje
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-rose-300">
          {expanded ? 'Ocultar' : 'Abrir'}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-rose-500/15">
          <p className="text-xs text-slate-300 leading-relaxed">
            Recomendación del fisio: aplica crema de uso tópico, coloca calor
            local durante 15 minutos y realiza el ejercicio 14 (automasaje).
          </p>

          <div className="flex items-center justify-between bg-slate-950/70 rounded-xl p-3 border border-slate-800">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Temporizador calor local
              </p>
              <p className="text-2xl font-bold tabular-nums text-white">
                {mins}:{secs}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSeconds(FIFTEEN_MIN);
                }}
                className="p-2.5 rounded-xl bg-slate-800 text-slate-300 active:scale-95 transition"
                aria-label="Reiniciar calor"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (seconds === 0) setSeconds(FIFTEEN_MIN);
                  setRunning((r) => !r);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5 active:scale-95 transition"
              >
                {running ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" /> Pausar
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> 15 min
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSelfMassage}
            className="w-full py-2.5 px-3 rounded-xl bg-violet-500/20 border border-violet-500/35 text-violet-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Sparkles className="w-4 h-4" /> Ir directo al Ejercicio 14 (Automasaje)
          </button>
        </div>
      )}
    </div>
  );
}
