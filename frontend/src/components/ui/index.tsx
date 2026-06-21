import { cn, avatarColor, getInitials, getScoreColor } from '@/lib/utils'
import { ReactNode } from 'react'

/* ── StatCard ─────────────────────────────────────────────────────────────── */
interface StatCardProps {
  label: string
  value: string | number
  change?: string
  changeUp?: boolean
  icon: ReactNode
  iconClass?: string
}
export function StatCard({ label, value, change, changeUp, icon, iconClass }: StatCardProps) {
  return (
    <div className="stat-card card-hover animate-slide">
      <div className="flex items-center gap-2.5">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0', iconClass)}>
          {icon}
        </div>
        <span className="text-xs font-medium text-gray-500">{label}</span>
      </div>
      <div className="text-2xl font-bold text-gray-900 font-display">{value}</div>
      {change && (
        <div className={cn('text-xs font-medium flex items-center gap-1', changeUp ? 'text-emerald-600' : 'text-rose-500')}>
          <span>{changeUp ? '↑' : '↓'}</span>
          {change}
        </div>
      )}
    </div>
  )
}

/* ── ScoreBadge ───────────────────────────────────────────────────────────── */
export function ScoreBadge({ score }: { score: number }) {
  return (
    <span className={cn('score-ring text-xs font-bold', getScoreColor(score))}>
      {score}
    </span>
  )
}

/* ── LeadAvatar ───────────────────────────────────────────────────────────── */
export function LeadAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-xs'
  return (
    <div className={cn('rounded-full flex items-center justify-center font-bold flex-shrink-0', sz, avatarColor(name))}>
      {getInitials(name)}
    </div>
  )
}

/* ── StatusDot ────────────────────────────────────────────────────────────── */
export function StatusDot({ status }: { status: 'hot' | 'warm' | 'cold' }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 text-xs font-semibold',
      status === 'hot'  && 'text-emerald-600',
      status === 'warm' && 'text-amber-600',
      status === 'cold' && 'text-gray-400',
    )}>
      <span className={cn(
        'w-1.5 h-1.5 rounded-full',
        status === 'hot'  && 'bg-emerald-500',
        status === 'warm' && 'bg-amber-400',
        status === 'cold' && 'bg-gray-300',
      )} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

/* ── IntentBar ────────────────────────────────────────────────────────────── */
export function IntentBar({ score }: { score: number }) {
  const color = score >= 75 ? 'bg-emerald-400' : score >= 45 ? 'bg-amber-400' : 'bg-purple-300'
  return (
    <div className="w-16 h-1.5 rounded-full bg-purple-100 overflow-hidden">
      <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${score}%` }} />
    </div>
  )
}

/* ── Card wrapper ─────────────────────────────────────────────────────────── */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('card p-5', className)}>{children}</div>
}

export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
      {action && <div className="text-xs text-purple-600 font-medium cursor-pointer hover:text-purple-800">{action}</div>}
    </div>
  )
}

/* ── Empty state ──────────────────────────────────────────────────────────── */
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center mb-3">
        <svg viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" className="w-6 h-6">
          <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
        </svg>
      </div>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}

/* ── Loading spinner ──────────────────────────────────────────────────────── */
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-10 h-10' : 'w-6 h-6'
  return (
    <div className={cn('border-2 border-purple-200 border-t-purple-600 rounded-full animate-spin', s)} />
  )
}
