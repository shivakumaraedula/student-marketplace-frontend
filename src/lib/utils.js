import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow } from 'date-fns'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price || 0)
}

export function formatTimeAgo(dateString) {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  } catch {
    return 'recently'
  }
}

export function getInitials(name) {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getConditionColor(condition) {
  switch (condition) {
    case 'Like New': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
    case 'Excellent': return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    case 'Good': return 'text-amber-400 bg-amber-400/10 border-amber-400/20'
    case 'Fair': return 'text-orange-400 bg-orange-400/10 border-orange-400/20'
    default: return 'text-text-muted bg-surface-2 border-border'
  }
}

export function getAvatarGradient(name) {
  const gradients = [
    'from-blue-500 to-purple-600',
    'from-cyan-500 to-blue-600',
    'from-purple-500 to-pink-600',
    'from-emerald-500 to-cyan-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
  ]
  if (!name) return gradients[0]
  const index = name.charCodeAt(0) % gradients.length
  return gradients[index]
}
