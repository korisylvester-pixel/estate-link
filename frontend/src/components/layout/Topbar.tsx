import { useAuthStore } from '@/lib/store'
import { useLocation } from 'react-router-dom'
import { getInitials } from '@/lib/utils'

const PAGE_TITLES: Record<string, string> = {
  '/':           'Overview Dashboard',
  '/leads':      'Leads Management',
  '/crm':        'CRM Pipeline',
  '/properties': 'Properties',
  '/chatbot':    'AI Chatbot',
  '/valuation':  'AI Property Valuation',
  '/voice':      'Voice Agent',
  '/social':     'Social Listening',
  '/ads':        'AI Ad Generator',
  '/concierge':  'Concierge AI',
  '/analytics':  'Analytics',
  '/investor':   'Investor Mode',
  '/settings':   'Settings',
}

export default function Topbar() {
  const { user } = useAuthStore()
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'EstateLink'

  return (
    <header className="bg-white border-b border-purple-100 px-6 py-3.5 flex items-center justify-between flex-shrink-0 z-10">
      <h1 className="font-display text-[17px] font-bold text-gray-900">{title}</h1>

      <div className="flex items-center gap-3">
        {/* Live badge */}
        <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse-dot" />
          24 Live Leads
        </div>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl border border-purple-100 flex items-center justify-center text-gray-500 hover:bg-purple-50 transition-colors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4.5 h-4.5 w-[18px] h-[18px]">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full border-2 border-white" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
            {getInitials(user?.full_name || 'Agent O')}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-gray-800 leading-tight">{user?.full_name || 'Agent'}</div>
            <div className="text-[11px] text-gray-400">{user?.agency_name || 'EstateLink'}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
