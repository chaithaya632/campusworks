'use client'

import { motion } from 'framer-motion'

export function ReadinessGauge({
  score,
  size = 56,
}: {
  score: number
  size?: number
}) {
  const stroke = size >= 80 ? 6 : 5
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  const color =
    score >= 85
      ? 'var(--color-primary)'
      : score >= 70
        ? 'var(--color-warning)'
        : 'var(--color-destructive)'

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Readiness score ${score} percent`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-secondary)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 5px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono font-semibold tabular-nums"
          style={{ fontSize: size >= 80 ? 20 : 14, color }}
        >
          {score}
        </span>
        {size >= 80 && (
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
            ready
          </span>
        )}
      </div>
    </div>
  )
}
