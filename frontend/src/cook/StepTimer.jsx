import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "../components/icons";
import { playTimerBeep } from "./timerBeep";

/**
 * A countdown for one step. When it reaches zero it beeps and flashes until
 * tapped. `children` sits beside the duration field (the Hide button).
 */
export default function StepTimer({ defaultMinutes, onTimerEnd, children }) {
  const [minutes, setMinutes] = useState(defaultMinutes);
  const [secondsRemaining, setSecondsRemaining] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [flashRed, setFlashRed] = useState(true);
  const intervalRef = useRef(null);
  const alarmIntervalRef = useRef(null);

  const displayM = Math.floor(secondsRemaining / 60);
  const displayS = secondsRemaining % 60;

  useEffect(() => {
    if (!running || secondsRemaining <= 0) return;
    intervalRef.current = setInterval(() => {
      setSecondsRemaining((s) => {
        if (s <= 1) {
          setRunning(false);
          setEnded(true);
          onTimerEnd?.();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, onTimerEnd]);

  // Looping alarm while ended
  useEffect(() => {
    if (!ended) return;
    playTimerBeep();
    alarmIntervalRef.current = setInterval(playTimerBeep, 1200);
    return () => {
      if (alarmIntervalRef.current) clearInterval(alarmIntervalRef.current);
    };
  }, [ended]);

  // Flashing red/white while ended
  useEffect(() => {
    if (!ended) return;
    const flash = setInterval(() => setFlashRed((r) => !r), 400);
    return () => clearInterval(flash);
  }, [ended]);

  const dismissAlarm = () => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    setEnded(false);
    setRunning(false);
    setMinutes(defaultMinutes);
    setSecondsRemaining(defaultMinutes * 60);
  };

  const setNewTimer = () => {
    setSecondsRemaining(minutes * 60);
    setEnded(false);
    setRunning(false);
  };
  const applyMinutes = (m) => {
    const val = Math.max(0, Math.min(999, m));
    setMinutes(val);
    if (!running) setSecondsRemaining(val * 60);
  };

  if (ended) {
    return (
      <button
        type="button"
        onClick={dismissAlarm}
        className={`w-full rounded-xl border-2 border-red-300 p-4 text-center font-semibold transition-colors duration-100 ${
          flashRed ? "bg-red-500 text-white" : "bg-white text-red-600"
        }`}
      >
        Timer ended — tap to stop alarm
      </button>
    );
  }

  return (
    <div className="rounded-xl border-2 border-amber-200 bg-amber-50/80 p-4 space-y-3">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-3xl font-mono font-semibold tabular-nums text-stone-800">
            {String(displayM).padStart(2, "0")}:
            {String(displayS).padStart(2, "0")}
          </span>
          {!ended && (
            <span className="text-sm text-stone-500">
              {running ? "running" : "paused"}
            </span>
          )}
        </div>
        {!ended && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning(!running)}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
            >
              {running ? (
                <PauseIcon className="h-4 w-4 shrink-0" />
              ) : (
                <PlayIcon className="h-4 w-4 shrink-0" />
              )}
              {running ? "Pause" : "Start"}
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm">
          <label className="text-stone-600">Duration (min):</label>
          <input
            type="number"
            min={0}
            max={999}
            value={minutes}
            onChange={(e) => applyMinutes(parseInt(e.target.value, 10) || 0)}
            className="w-20 rounded border border-stone-200 px-2 py-1 text-stone-800"
            disabled={running}
          />
        </div>
        {children}
      </div>
    </div>
  );
}
