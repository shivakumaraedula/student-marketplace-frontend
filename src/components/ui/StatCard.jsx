import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '../../lib/utils'

function useCountUp(target, duration = 1500) {
  const [count, setCount] = useState(0)
  const startTime = useRef(null)

  useEffect(() => {
    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp
      const progress = Math.min((timestamp - startTime.current) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(animate)
    }
    const raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return count
}

export default function StatCard({ icon: Icon, label, value, prefix = '', suffix = '', change, changeType = 'up', color = 'blue', delay = 0 }) {
  const numericValue = typeof value === 'number' ? value : parseInt(value) || 0
  const animatedValue = useCountUp(numericValue, 1200)

  const colorMap = {
    blue: { bg: 'rgba(59, 130, 246, 0.1)', icon: '#3B82F6', glow: 'rgba(59, 130, 246, 0.2)', border: 'rgba(59, 130, 246, 0.2)' },
    purple: { bg: 'rgba(139, 92, 246, 0.1)', icon: '#8B5CF6', glow: 'rgba(139, 92, 246, 0.2)', border: 'rgba(139, 92, 246, 0.2)' },
    emerald: { bg: 'rgba(16, 185, 129, 0.1)', icon: '#10B981', glow: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 0.2)' },
    amber: { bg: 'rgba(245, 158, 11, 0.1)', icon: '#F59E0B', glow: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 0.2)' },
    rose: { bg: 'rgba(244, 63, 94, 0.1)', icon: '#F43F5E', glow: 'rgba(244, 63, 94, 0.2)', border: 'rgba(244, 63, 94, 0.2)' },
    cyan: { bg: 'rgba(6, 182, 212, 0.1)', icon: '#06B6D4', glow: 'rgba(6, 182, 212, 0.2)', border: 'rgba(6, 182, 212, 0.2)' },
  }

  const c = colorMap[color] || colorMap.blue

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      className="stat-card"
      style={{ borderColor: c.border }}
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 rounded-2xl opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle at top left, ${c.glow}, transparent 60%)` }}
      />

      <div className="flex items-start justify-between mb-4 relative">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: c.bg, boxShadow: `0 0 20px ${c.glow}` }}
        >
          <Icon size={20} style={{ color: c.icon }} />
        </div>
        {change !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-display font-semibold px-2 py-1 rounded-lg',
            changeType === 'up' ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'
          )}>
            {changeType === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change}
          </div>
        )}
      </div>

      <div className="relative">
        <div className="font-display font-bold text-2xl text-text mb-1">
          {prefix}{animatedValue.toLocaleString()}{suffix}
        </div>
        <div className="text-sm text-text-muted font-body">{label}</div>
      </div>
    </motion.div>
  )
}
