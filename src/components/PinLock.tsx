import { useState } from 'react';
import { Lock, Delete } from 'lucide-react';

interface PinLockProps {
  onUnlock: (pin: string) => void;
}

export function PinLock({ onUnlock }: PinLockProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitPin = async (candidate: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: candidate }),
      });
      if (res.ok) {
        onUnlock(candidate);
      } else {
        setError('PIN incorrecto');
        setPin('');
      }
    } catch {
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleDigit = (digit: string) => {
    if (loading || pin.length >= 8) return;
    const next = pin + digit;
    setPin(next);
    setError('');
  };

  const handleDelete = () => {
    if (loading) return;
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-6 safe-top safe-bottom">
      <div className="w-full max-w-xs flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center mb-4">
          <Lock className="w-7 h-7 text-teal-400" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Fisio Cervical</h1>
        <p className="text-sm text-slate-400 mt-1 text-center">
          Ingresa tu PIN para acceder a tu rutina
        </p>

        <div className="flex gap-2.5 my-6 min-h-8 items-center justify-center">
          {pin.length === 0 ? (
            <span className="text-xs text-slate-500 tracking-widest uppercase">
              ••••
            </span>
          ) : (
            Array.from({ length: pin.length }).map((_, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50"
              />
            ))
          )}
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-medium mb-4">{error}</p>
        )}

        <div className="grid grid-cols-3 gap-3 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="h-14 rounded-2xl bg-slate-900 border border-slate-800 text-xl font-semibold active:scale-95 active:bg-slate-800 transition"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-slate-900/60 border border-slate-800/60 flex items-center justify-center text-slate-400 active:scale-95 transition"
            aria-label="Borrar"
          >
            <Delete className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-slate-900 border border-slate-800 text-xl font-semibold active:scale-95 active:bg-slate-800 transition"
          >
            0
          </button>
          <button
            type="button"
            disabled={!pin || loading}
            onClick={() => submitPin(pin)}
            className="h-14 rounded-2xl bg-teal-500 text-slate-950 font-bold text-sm disabled:opacity-40 active:scale-95 transition"
          >
            {loading ? '...' : 'Entrar'}
          </button>
        </div>
      </div>
    </div>
  );
}
