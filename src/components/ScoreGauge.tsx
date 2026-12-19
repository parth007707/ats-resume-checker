import { useEffect, useState } from 'react';

interface ScoreGaugeProps {
  score: number;
  label: string;
  isDark?: boolean;
}

export function ScoreGauge({ score, label, isDark = false }: ScoreGaugeProps) {
  const target = Math.max(0, Math.min(100, score));
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAnimatedScore(target);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setAnimatedScore(target);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [target]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const tone =
    target >= 82
      ? { stroke: isDark ? '#22c55e' : '#15803d', text: 'text-emerald-700 dark:text-emerald-400' }
      : target >= 68
        ? { stroke: isDark ? '#60a5fa' : '#1d4ed8', text: 'text-blue-700 dark:text-blue-400' }
        : target >= 50
          ? { stroke: isDark ? '#f59e0b' : '#b45309', text: 'text-amber-700 dark:text-amber-400' }
          : { stroke: isDark ? '#f87171' : '#b91c1c', text: 'text-red-700 dark:text-red-400' };

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-32 w-32 shrink-0">
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 132 132"
          aria-hidden="true"
        >
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={isDark ? '#1e293b' : '#e2e8f0'}
            strokeWidth="10"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {target}
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            / 100
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <p className={`text-base font-semibold ${tone.text}`}>{label}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Transparent 100-point rubric: Skills (25), Keywords (25), Experience
          (20), Education (10), and Formatting (20).
        </p>
      </div>
    </div>
  );
}
