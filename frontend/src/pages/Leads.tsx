import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { leadsApi } from '@/lib/api'
import { LeadAvatar, ScoreBadge, IntentBar, StatusDot, Spinner, Card } from '@/components/ui'
import { formatNaira } from '@/lib/utils'
import toast from 'react-hot-toast'

const FILTERS = [
  { label: 'All', value: undefined },
  { label: 'Hot', value: 'hot' },
  { label: 'Warm', value: 'warm' },
  { label: 'Cold', value: 'cold' },
]
const TYPE_FILTERS = [
  { label: 'All Types', value: undefined },
  { label: 'Buyers', value: 'buyer' },
  { label: 'Renters', value: 'renter' },
  { label: 'Investors', value: 'investor' },
  { label: 'Commercial', value: 'commercial' },
]

export default function Leads() {
  const [status, setStatus] = useState<string | undefined>()
  const [leadType, setLeadType] = useState<string | undefined>()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showAdd, setShowAdd] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['leads', status, leadType, search, page],
    queryFn: () => leadsApi.list({ status, lead_type: leadType, search: search || undefined, page, limit: 15 }).then(r => r.data),
  })

  const addMutation = useMutation({
    mutationFn: (form: any) => leadsApi.create(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] })
      setShowAdd(false)
      toast.success('Lead created!')
    },
    onError: () => toast.error('Failed to create lead'),
  })

  const leads = data?.items || DEMO_LEADS
  const total = data?.total || DEMO_LEADS.length

  return (
    <div className="space-y-4 animate-slide">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-gray-900">Leads</h2>
          <p className="text-sm text-gray-500">{total.toLocaleString()} total leads in your pipeline</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Lead</button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex bg-white border border-purple-100 rounded-xl p-1 gap-1">
          {FILTERS.map(f => (
            <button key={f.label}
              onClick={() => { setStatus(f.value); setPage(1) }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${status === f.value ? 'bg-purple-600 text-white' : 'text-gray-500 hover:bg-purple-50'}`}>
              {f.label}
            </button>
          ))}
        </div>
        <select className="select w-auto text-xs" value={leadType || ''} onChange={e => { setLeadType(e.target.value || undefined); setPage(1) }}>
          {TYPE_FILTERS.map(f => <option key={f.label} value={f.value || ''}>{f.label}</option>)}
        </select>
        <div className="flex-1 min-w-48 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input className="input pl-9 text-xs" placeholder="Search by name, email, location…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th><th>Type</th><th>Location</th><th>Budget</th>
                  <th>Score</th><th>Timeline</th><th>Status</th><th>Source</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead: any) => (
                  <tr key={lead.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <LeadAvatar name={lead.full_name} size="sm" />
                        <div>
                          <div className="font-semibold text-gray-800 text-sm">{lead.full_name}</div>
                          <div className="text-[10px] text-gray-400">{lead.email || lead.phone || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="capitalize text-xs font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">{lead.lead_type}</span></td>
                    <td className="text-xs">{lead.preferred_location || '—'}</td>
                    <td className="text-xs font-medium">{lead.budget_max ? formatNaira(lead.budget_max) : '—'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <IntentBar score={lead.intent_score} />
                        <ScoreBadge score={lead.intent_score} />
                      </div>
                    </td>
                    <td className="text-xs text-gray-500">{lead.timeline_days ? `${lead.timeline_days}d` : '—'}</td>
                    <td><StatusDot status={lead.status} /></td>
                    <td className="text-xs text-gray-400">{lead.source || 'website'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {(data?.pages || 1) > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-purple-50">
            <span className="text-xs text-gray-500">Page {page} of {data?.pages}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-ghost text-xs disabled:opacity-40">← Prev</button>
              <button disabled={page === data?.pages} onClick={() => setPage(p => p + 1)} className="btn-ghost text-xs disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </Card>

      {/* Add Lead Modal */}
      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onSubmit={addMutation.mutate} loading={addMutation.isPending} />}
    </div>
  )
}

function AddLeadModal({ onClose, onSubmit, loading }: any) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', lead_type: 'buyer', preferred_location: '', budget_max: '', timeline_days: '30', source: 'website' })
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-slide" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-lg font-bold text-gray-900 mb-4">Add New Lead</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Full name *</label><input className="input" value={form.full_name} onChange={e => set('full_name', e.target.value)} /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Email</label><input className="input" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Phone</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Type</label>
              <select className="select" value={form.lead_type} onChange={e => set('lead_type', e.target.value)}>
                <option value="buyer">Buyer</option><option value="renter">Renter</option><option value="investor">Investor</option><option value="commercial">Commercial</option>
              </select>
            </div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Location</label><input className="input" value={form.preferred_location} onChange={e => set('preferred_location', e.target.value)} placeholder="Lekki, VI…" /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Budget (₦)</label><input className="input" type="number" value={form.budget_max} onChange={e => set('budget_max', e.target.value)} placeholder="120000000" /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Timeline (days)</label>
              <select className="select" value={form.timeline_days} onChange={e => set('timeline_days', e.target.value)}>
                <option value="30">30 days</option><option value="60">60 days</option><option value="90">90 days</option>
              </select>
            </div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Source</label>
              <select className="select" value={form.source} onChange={e => set('source', e.target.value)}>
                <option value="website">Website</option><option value="chatbot">Chatbot</option><option value="social">Social</option><option value="referral">Referral</option><option value="ads">Ads</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" disabled={loading || !form.full_name}
            onClick={() => onSubmit({ ...form, budget_max: form.budget_max ? parseFloat(form.budget_max) : null, timeline_days: parseInt(form.timeline_days) })}>
            {loading ? 'Saving…' : 'Add Lead'}
          </button>
        </div>
      </div>
    </div>
  )
}

const DEMO_LEADS = [
  { id: 1, full_name: 'Adewale Okonkwo',   email: 'adewale@email.com', lead_type: 'buyer',     status: 'hot',  intent_score: 92, preferred_location: 'Lekki Phase 1',  budget_max: 120_000_000, timeline_days: 30, source: 'chatbot' },
  { id: 2, full_name: 'Emeka Anyanwu',     email: 'emeka@email.com',   lead_type: 'investor',  status: 'hot',  intent_score: 96, preferred_location: 'Banana Island',   budget_max: 500_000_000, timeline_days: 30, source: 'referral' },
  { id: 3, full_name: 'Chidi Madu',        email: 'chidi@email.com',   lead_type: 'investor',  status: 'hot',  intent_score: 85, preferred_location: 'Ibeju-Lekki',     budget_max: 50_000_000,  timeline_days: 60, source: 'social' },
  { id: 4, full_name: 'Funmilayo Olawale', email: 'funmi@email.com',   lead_type: 'renter',    status: 'warm', intent_score: 78, preferred_location: 'Victoria Island',  budget_max: 6_000_000,   timeline_days: 30, source: 'website' },
  { id: 5, full_name: 'Ngozi Kalu',        email: 'ngozi@email.com',   lead_type: 'commercial',status: 'warm', intent_score: 63, preferred_location: 'Lagos Island',     budget_max: 200_000_000, timeline_days: 90, source: 'ads' },
  { id: 6, full_name: 'Taiwo Johnson',     email: 'taiwo@email.com',   lead_type: 'buyer',     status: 'warm', intent_score: 71, preferred_location: 'Ikeja GRA',        budget_max: 75_000_000,  timeline_days: 60, source: 'website' },
  { id: 7, full_name: 'Bolarinde Ige',     email: 'bola@email.com',    lead_type: 'buyer',     status: 'cold', intent_score: 44, preferred_location: 'Ajah',             budget_max: 90_000_000,  timeline_days: 90, source: 'ads' },
]
