import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { crmApi, propertiesApi, chatApi, valuationApi, analyticsApi, investorApi, voiceApi, socialApi, adsApi } from '@/lib/api'
import { Card, CardHeader, LeadAvatar, Spinner, EmptyState } from '@/components/ui'
import { formatNaira, formatNairaFull, getInitials } from '@/lib/utils'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import toast from 'react-hot-toast'

// ══════════════════════════════════════════════════════════════════════════════
// CRM PIPELINE
// ══════════════════════════════════════════════════════════════════════════════
const STAGES = [
  { key: 'new_lead',    label: 'New Lead',    color: 'bg-purple-100 text-purple-700' },
  { key: 'qualified',   label: 'Qualified',   color: 'bg-amber-100 text-amber-700' },
  { key: 'inspection',  label: 'Inspection',  color: 'bg-blue-100 text-blue-700' },
  { key: 'offer_sent',  label: 'Offer Sent',  color: 'bg-emerald-100 text-emerald-700' },
  { key: 'negotiation', label: 'Negotiation', color: 'bg-orange-100 text-orange-700' },
  { key: 'closed_won',  label: 'Closed ✓',   color: 'bg-purple-900 text-white' },
]
const DEMO_PIPELINE: Record<string, any[]> = {
  new_lead:    [{ id:1, lead:{ full_name:'Adewale Okonkwo' }, deal_value:120_000_000, property:{ area:'Lekki Phase 1' } }, { id:2, lead:{ full_name:'Taiwo Johnson' }, deal_value:75_000_000, property:{ area:'Ikeja GRA' } }],
  qualified:   [{ id:3, lead:{ full_name:'Emeka Anyanwu' }, deal_value:500_000_000, property:{ area:'Banana Island' } }, { id:4, lead:{ full_name:'Chidi Madu' }, deal_value:50_000_000, property:{ area:'Ibeju-Lekki' } }],
  inspection:  [{ id:5, lead:{ full_name:'Funmilayo Olawale' }, deal_value:6_000_000, property:{ area:'Victoria Island' } }],
  offer_sent:  [{ id:6, lead:{ full_name:'Ngozi Kalu' }, deal_value:200_000_000, property:{ area:'Lagos Island' } }],
  negotiation: [],
  closed_won:  [{ id:7, lead:{ full_name:'Bolarinde Ige' }, deal_value:90_000_000, property:{ area:'Ajah' } }],
}

export function CRMPipeline() {
  const { data, isLoading } = useQuery({ queryKey: ['crm'], queryFn: () => crmApi.pipeline().then(r => r.data), })
  const pipeline = data || DEMO_PIPELINE
  return (
    <div className="animate-slide space-y-4">
      <div><h2 className="font-display text-xl font-bold text-gray-900">CRM Pipeline</h2><p className="text-sm text-gray-500">Manage deals across all stages</p></div>
      {isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {STAGES.map(stage => {
            const deals = pipeline[stage.key] || []
            return (
              <div key={stage.key} className="min-w-[200px] flex-shrink-0">
                <div className={`text-xs font-semibold px-3 py-2 rounded-t-xl flex items-center justify-between ${stage.color}`}>
                  <span>{stage.label}</span>
                  <span className="opacity-70">{deals.length}</span>
                </div>
                <div className="bg-purple-50 rounded-b-xl p-2 min-h-[120px] space-y-2">
                  {deals.length === 0 && <p className="text-xs text-gray-400 text-center pt-4">No deals</p>}
                  {deals.map((deal: any) => (
                    <div key={deal.id} className="bg-white rounded-xl p-3 shadow-card cursor-pointer hover:shadow-card-hover transition-shadow">
                      <div className="flex items-center gap-2 mb-1.5">
                        <LeadAvatar name={deal.lead?.full_name || '?'} size="sm" />
                        <span className="text-xs font-semibold text-gray-800 truncate">{deal.lead?.full_name}</span>
                      </div>
                      <div className="text-xs font-bold text-purple-600">{formatNaira(deal.deal_value || 0)}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{deal.property?.area || '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// PROPERTIES
// ══════════════════════════════════════════════════════════════════════════════
const DEMO_PROPS = [
  { id:1, title:'4-Bed Duplex, Lekki Phase 1', area:'Lekki', property_type:'duplex', listing_type:'for_sale', price:185_000_000, bedrooms:4, bathrooms:4, size_sqm:350, is_featured:true, views:284, inquiries:18, emoji:'🏠' },
  { id:2, title:'Commercial Office, Lagos Island', area:'Lagos Island', property_type:'commercial', listing_type:'for_rent', price:18_000_000, size_sqm:420, is_featured:false, views:142, inquiries:9, emoji:'🏢' },
  { id:3, title:'500sqm Land, Ibeju-Lekki', area:'Ibeju-Lekki', property_type:'land', listing_type:'for_sale', price:45_000_000, size_sqm:500, is_featured:false, views:98, inquiries:12, emoji:'🌿' },
  { id:4, title:'Penthouse, Banana Island', area:'Ikoyi', property_type:'penthouse', listing_type:'for_sale', price:650_000_000, bedrooms:5, bathrooms:6, size_sqm:800, is_featured:true, views:512, inquiries:31, emoji:'🏰' },
  { id:5, title:'3-Bed Apartment, Victoria Island', area:'Victoria Island', property_type:'apartment', listing_type:'for_rent', price:9_500_000, bedrooms:3, bathrooms:3, size_sqm:180, is_featured:false, views:210, inquiries:24, emoji:'🏡' },
]
export function Properties() {
  const [area, setArea] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['properties', area], queryFn: () => propertiesApi.list({ area: area || undefined }).then(r => r.data) })
  const props = data?.items || DEMO_PROPS
  return (
    <div className="animate-slide space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-xl font-bold text-gray-900">Properties</h2><p className="text-sm text-gray-500">{(data?.total || 246).toLocaleString()} active listings</p></div>
        <button className="btn-primary">+ Add Property</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {['', 'Lekki', 'Victoria Island', 'Ikoyi', 'Ibeju-Lekki', 'Ajah'].map(a => (
          <button key={a} onClick={() => setArea(a)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${area === a ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-500 border-purple-100 hover:border-purple-400'}`}>
            {a || 'All Areas'}
          </button>
        ))}
      </div>
      {isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {props.map((p: any) => (
            <Card key={p.id} className="card-hover p-0 overflow-hidden">
              <div className="h-32 flex items-center justify-center text-5xl" style={{ background: 'linear-gradient(135deg, #EDE9FE 0%, #FEF3C7 100%)' }}>
                {p.emoji || '🏠'}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-sm text-gray-900 leading-snug">{p.title}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${p.listing_type === 'for_sale' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                    {p.listing_type === 'for_sale' ? 'For Sale' : 'For Rent'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mb-2">📍 {p.area}</p>
                <div className="font-bold text-purple-600 text-base mb-3">{formatNairaFull(p.price)}{p.listing_type === 'for_rent' ? '/yr' : ''}</div>
                <div className="flex items-center gap-3 text-xs text-gray-400 border-t border-purple-50 pt-2.5">
                  {p.bedrooms && <span>🛏 {p.bedrooms}</span>}
                  {p.bathrooms && <span>🚿 {p.bathrooms}</span>}
                  {p.size_sqm && <span>📐 {p.size_sqm}sqm</span>}
                  <span className="ml-auto">👁 {p.views}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// AI CHATBOT
// ══════════════════════════════════════════════════════════════════════════════
export function Chatbot() {
  const [sessionId] = useState(() => crypto.randomUUID())
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hi! I\'m EstateLink AI 👋 I help you find the perfect property in Lagos. Are you looking to buy, rent, or invest?' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const { data: stats } = useQuery({ queryKey: ['chatbot-stats'], queryFn: () => chatApi.stats().then(r => r.data) })

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const msg = input.trim(); setInput('')
    setMessages(m => [...m, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const { data } = await chatApi.send({ session_id: sessionId, message: msg })
      setMessages(m => [...m, { role: 'assistant', content: data.reply }])
    } catch { setMessages(m => [...m, { role: 'assistant', content: 'I\'m having trouble connecting right now. Please try again in a moment.' }]) }
    setLoading(false)
  }

  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2 flex flex-col" style={{ height: '600px' }}>
        <div className="flex items-center gap-3 pb-4 border-b border-purple-100 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div><div className="font-semibold text-gray-900 text-sm">EstateLink AI Assistant</div><div className="flex items-center gap-1.5 text-xs text-emerald-600"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />Always online</div></div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-purple-600 text-white rounded-br-sm' : 'bg-purple-50 text-gray-800 rounded-bl-sm'}`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && <div className="flex justify-start"><div className="bg-purple-50 px-4 py-2.5 rounded-2xl rounded-bl-sm"><div className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div></div></div>}
          <div ref={bottomRef} />
        </div>
        <div className="flex gap-2 mt-4 pt-4 border-t border-purple-100">
          <input className="input flex-1" placeholder="Type your message…" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          <button className="btn-primary px-4" onClick={send}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </Card>
      <div className="space-y-4">
        <Card><CardHeader title="Performance (30 days)" />
          {[['Total conversations', (stats?.total_conversations || 2841).toLocaleString()], ['Leads captured', (stats?.leads_captured || 1284).toLocaleString(), 'text-emerald-600'], ['Inspections booked', (stats?.inspections_booked || 312).toLocaleString()], ['Escalated to agents', (stats?.escalated_to_agents || 87).toLocaleString()], ['Avg response time', `${stats?.avg_response_time_s || 1.2}s`, 'text-purple-600'], ['Lead capture rate', `${stats?.lead_capture_rate || 45.2}%`, 'text-emerald-600']].map(([l, v, c]) => (
            <div key={l} className="flex justify-between items-center py-2 border-b border-purple-50 last:border-0">
              <span className="text-xs text-gray-500">{l}</span>
              <span className={`text-sm font-bold ${c || 'text-gray-900'}`}>{v}</span>
            </div>
          ))}
        </Card>
        <Card><CardHeader title="Quick replies" />
          <div className="flex flex-wrap gap-2">
            {['I need a 3-bed in Lekki under ₦150M', 'Looking to invest in Lagos', 'Show me land in Ibeju-Lekki', 'Book an inspection'].map(q => (
              <button key={q} onClick={() => { setInput(q) }} className="text-xs bg-purple-50 text-purple-600 px-2.5 py-1.5 rounded-lg hover:bg-purple-100 transition-colors text-left">{q}</button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// VALUATION
// ══════════════════════════════════════════════════════════════════════════════
export function Valuation() {
  const [form, setForm] = useState({ address: '4-Bed Duplex, Admiralty Way, Lekki Phase 1', property_type: 'duplex', size_sqm: 350, bedrooms: 4, year_built: 2019, area: 'lekki phase 1' })
  const [result, setResult] = useState<any>(null)
  const mut = useMutation({ mutationFn: (d: any) => valuationApi.estimate(d).then(r => r.data), onSuccess: setResult })

  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader title="🔢 AI Property Valuation" />
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-gray-500 mb-1 block">Property address</label><input className="input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Type</label>
              <select className="select" value={form.property_type} onChange={e => setForm(p => ({ ...p, property_type: e.target.value }))}>
                {['apartment','duplex','land','commercial','penthouse','terrace'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Size (sqm)</label><input className="input" type="number" value={form.size_sqm} onChange={e => setForm(p => ({ ...p, size_sqm: Number(e.target.value) }))} /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Bedrooms</label><input className="input" type="number" value={form.bedrooms} onChange={e => setForm(p => ({ ...p, bedrooms: Number(e.target.value) }))} /></div>
            <div><label className="text-xs font-medium text-gray-500 mb-1 block">Year built</label><input className="input" type="number" value={form.year_built} onChange={e => setForm(p => ({ ...p, year_built: Number(e.target.value) }))} /></div>
            <div className="col-span-2"><label className="text-xs font-medium text-gray-500 mb-1 block">Area / Neighbourhood</label><input className="input" value={form.area} onChange={e => setForm(p => ({ ...p, area: e.target.value }))} placeholder="e.g. lekki, vi, ikoyi" /></div>
          </div>
          <button className="btn-primary w-full" onClick={() => mut.mutate(form)} disabled={mut.isPending}>
            {mut.isPending ? 'Analysing…' : 'Run AI Valuation →'}
          </button>
        </div>
      </Card>
      <Card>
        <CardHeader title="Valuation Report" />
        {!result ? <EmptyState message="Fill in the form and run a valuation to see results" /> : (
          <div className="space-y-1">
            <div className="text-center py-4 mb-2">
              <div className="text-xs text-gray-500 mb-1">Estimated Market Value</div>
              <div className="font-display text-3xl font-bold text-purple-600">{formatNairaFull(result.estimated_value)}</div>
              <div className="inline-flex items-center gap-1.5 mt-2 bg-amber-50 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                📈 {result.verdict === 'underpriced' ? 'Underpriced' : result.verdict === 'overpriced' ? 'Overpriced' : 'Fair Market Price'}
              </div>
            </div>
            {[
              ['Price per sqm', formatNairaFull(result.price_per_sqm)],
              ['Area avg / sqm', formatNairaFull(result.area_average_sqm)],
              ['Comparable sales', `${result.comparable_count} found`],
              ['Confidence score', `${(result.confidence_score * 100).toFixed(0)}%`, 'text-emerald-600'],
              ['Est. rental yield', `${result.rental_yield_estimate}% p.a.`, 'text-purple-600'],
            ].map(([l, v, c]) => (
              <div key={l} className="flex justify-between items-center py-2 border-b border-purple-50 last:border-0">
                <span className="text-xs text-gray-500">{l}</span>
                <span className={`text-sm font-bold ${c || 'text-gray-900'}`}>{v}</span>
              </div>
            ))}
            {result.ai_commentary && <p className="text-xs text-gray-500 mt-3 p-3 bg-purple-50 rounded-xl leading-relaxed">{result.ai_commentary}</p>}
          </div>
        )}
      </Card>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ANALYTICS
// ══════════════════════════════════════════════════════════════════════════════
export function Analytics() {
  const { data: dash } = useQuery({ queryKey: ['dashboard'], queryFn: () => analyticsApi.dashboard().then(r => r.data) })
  const { data: conv } = useQuery({ queryKey: ['conversion'], queryFn: () => analyticsApi.conversion().then(r => r.data) })
  const monthly = (conv?.months || ['Jan','Feb','Mar','Apr','May','Jun']).map((m: string, i: number) => ({ month: m, leads: (conv?.monthly_volume || [820,940,880,1050,1180,1284])[i] }))
  const heatmap = Array.from({ length: 42 }, (_, i) => ({ intensity: Math.floor(Math.random() * 5) }))

  return (
    <div className="animate-slide space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[['Conversion Rate', '14.2%', '↑ 2.1% vs last month'], ['Cost Per Lead', '₦4,200', '↓ 18% (improved)'], ['Avg Deal Size', '₦142M', '↑ 8% vs last month']].map(([l, v, c]) => (
          <Card key={l} className="card-hover">
            <div className="text-xs text-gray-500 mb-1">{l}</div>
            <div className="font-display text-2xl font-bold text-gray-900">{v}</div>
            <div className="text-xs text-emerald-600 mt-1">{c}</div>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Monthly Lead Volume" />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F0FF" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #EDE9FE', fontSize: 12 }} />
              <Line type="monotone" dataKey="leads" stroke="#7C3AED" strokeWidth={2.5} dot={{ fill: '#7C3AED', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title="Engagement Heatmap — This Week" />
          <p className="text-xs text-gray-400 mb-3">Mon → Sun, each row = time slot</p>
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {heatmap.map((cell, i) => {
              const colors = ['bg-purple-50', 'bg-purple-100', 'bg-purple-300', 'bg-purple-600', 'bg-purple-900']
              return <div key={i} className={`h-4 rounded-sm ${colors[cell.intensity]}`} />
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 text-[10px] text-gray-400">
            <span>Less</span>
            {['bg-purple-50','bg-purple-100','bg-purple-300','bg-purple-600','bg-purple-900'].map(c => <span key={c} className={`w-3 h-3 rounded-sm ${c}`} />)}
            <span>More</span>
          </div>
        </Card>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// INVESTOR MODE
// ══════════════════════════════════════════════════════════════════════════════
export function InvestorMode() {
  const [form, setForm] = useState({ purchase_price_m: 150, annual_rent_m: 10, annual_appreciation_pct: 10, hold_years: 5 })
  const [result, setResult] = useState<any>(null)
  const { data: hotspots } = useQuery({ queryKey: ['hotspots'], queryFn: () => investorApi.hotspots().then(r => r.data) })
  const mut = useMutation({ mutationFn: (d: any) => investorApi.roi(d).then(r => r.data), onSuccess: setResult })

  const slider = (key: keyof typeof form, label: string, min: number, max: number, step: number, fmt: (v: number) => string) => (
    <div key={key}>
      <div className="flex justify-between text-xs text-gray-500 mb-1.5"><span>{label}</span><span className="font-bold text-gray-900">{fmt(form[key])}</span></div>
      <input type="range" min={min} max={max} step={step} value={form[key]}
        onChange={e => setForm(p => ({ ...p, [key]: Number(e.target.value) }))}
        className="w-full accent-purple-600" />
    </div>
  )

  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-4">
        <Card>
          <CardHeader title="💰 ROI Calculator" />
          <div className="space-y-5">
            {slider('purchase_price_m', 'Purchase Price', 10, 500, 5, v => `₦${v}M`)}
            {slider('annual_rent_m', 'Annual Rent', 1, 50, 1, v => `₦${v}M`)}
            {slider('annual_appreciation_pct', 'Annual Appreciation', 1, 30, 1, v => `${v}%`)}
            {slider('hold_years', 'Hold Period', 1, 20, 1, v => `${v} yrs`)}
            <button className="btn-primary w-full" onClick={() => mut.mutate(form)} disabled={mut.isPending}>
              {mut.isPending ? 'Calculating…' : 'Calculate ROI →'}
            </button>
          </div>
        </Card>
        <Card>
          <CardHeader title="High-Growth Lagos Areas" />
          <div className="space-y-2">
            {(hotspots?.hotspots || DEMO_HOTSPOTS).map((h: any) => (
              <div key={h.area} className="flex items-center justify-between p-2.5 bg-purple-50 rounded-xl">
                <div><div className="text-xs font-semibold text-gray-800">{h.area}</div><div className="text-[10px] text-gray-500">{h.reason}</div></div>
                <span className="text-xs font-bold text-purple-600 bg-white px-2.5 py-1 rounded-full">+{h.growth_pct}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card>
        <CardHeader title="Investment Projection" />
        {!result ? <EmptyState message="Set your parameters and calculate ROI" /> : (
          <div className="space-y-1">
            {[['Total rental income', `₦${result.total_rental_income_m}M`], ['Projected property value', `₦${result.projected_property_value_m}M`], ['Total gain', `₦${result.total_gain_m}M`, 'text-emerald-600'], ['Gross rental yield', `${result.gross_rental_yield_pct}%`, 'text-purple-600']].map(([l, v, c]) => (
              <div key={l} className="flex justify-between items-center py-2 border-b border-purple-50 last:border-0">
                <span className="text-xs text-gray-500">{l}</span>
                <span className={`text-sm font-bold ${c || 'text-gray-900'}`}>{v}</span>
              </div>
            ))}
            <div className="text-center py-4">
              <div className="text-xs text-gray-500 mb-1">Total ROI</div>
              <div className="font-display text-4xl font-bold text-purple-600">{result.roi_pct}%</div>
              <div className="w-full bg-purple-100 rounded-full h-2 mt-3"><div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all" style={{ width: `${Math.min(result.roi_pct, 100)}%` }} /></div>
            </div>
            {result.yearly_breakdown?.length > 0 && (
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={result.yearly_breakdown.slice(0, 10)}>
                  <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `Yr ${v}`} />
                  <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₦${v}M`} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 11 }} formatter={(v: any) => [`₦${v}M`, 'Total Return']} />
                  <Bar dataKey="total_return_m" radius={[4, 4, 0, 0]} fill="#A78BFA" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
const DEMO_HOTSPOTS = [{ area: 'Ibeju-Lekki 🔥', growth_pct: 42, reason: 'Dangote Refinery corridor' }, { area: 'Sangotedo', growth_pct: 28, reason: 'Infrastructure development' }, { area: 'Epe Corridor', growth_pct: 35, reason: 'New bridge expansion' }, { area: 'Lekki Phase 2', growth_pct: 22, reason: 'Spillover from Phase 1' }, { area: 'Ajah', growth_pct: 18, reason: 'Growing middle class' }]

// ══════════════════════════════════════════════════════════════════════════════
// VOICE AGENT
// ══════════════════════════════════════════════════════════════════════════════
export function VoiceAgent() {
  const { data: stats } = useQuery({ queryKey: ['voice-stats'], queryFn: () => voiceApi.stats().then(r => r.data) })
  const { data: calls } = useQuery({ queryKey: ['voice-calls'], queryFn: () => voiceApi.calls().then(r => r.data) })
  const s = stats || { calls_made: 147, qualified: 89, forwarded: 58, no_answer: 23, failed: 5 }
  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-purple-600 flex items-center justify-center mx-auto mb-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-8 h-8"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 9.82 19.79 19.79 0 0 1 1.61 1.18 2 2 0 0 1 3.6 0h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 7.57a16 16 0 0 0 6.11 6.11l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </div>
        <h3 className="font-display text-lg font-bold text-gray-900 mb-1">AI Voice Agent</h3>
        <p className="text-sm text-gray-500 mb-4">Automatically calls, qualifies, and routes leads to your agents</p>
        <button className="btn-secondary" onClick={() => toast.success('Voice campaign started for 12 warm leads!')}>▶ Start Voice Campaign</button>
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[['Calls Made', s.calls_made], ['Qualified', s.qualified], ['Forwarded', s.forwarded]].map(([l, v]) => (
            <div key={l} className="bg-purple-50 rounded-xl p-3"><div className="font-display text-2xl font-bold text-purple-600">{v}</div><div className="text-xs text-gray-500 mt-0.5">{l}</div></div>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="Recent Voice Calls" />
        <div className="space-y-0">
          {(calls?.calls || DEMO_CALLS).map((c: any) => (
            <div key={c.id} className="flex items-start gap-3 py-3 border-b border-purple-50 last:border-0">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5 ${c.status === 'completed' ? 'bg-emerald-100' : c.status === 'no_answer' ? 'bg-gray-100' : 'bg-rose-100'}`}>
                {c.status === 'completed' ? '✅' : c.status === 'no_answer' ? '📵' : '❌'}
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-800">{c.lead_name}</div>
                <div className="text-xs text-gray-500">{c.outcome ? `Outcome: ${c.outcome}` : 'No answer — retry scheduled'}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">{c.duration_seconds ? `${Math.floor(c.duration_seconds / 60)}m ${c.duration_seconds % 60}s` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
const DEMO_CALLS = [{ id:1, lead_name:'Adewale Okonkwo', status:'completed', outcome:'qualified', duration_seconds:202 }, { id:2, lead_name:'Taiwo Johnson', status:'completed', outcome:'warm', duration_seconds:131 }, { id:3, lead_name:'Unknown', status:'no_answer', outcome:null, duration_seconds:0 }, { id:4, lead_name:'Emeka Anyanwu', status:'completed', outcome:'forwarded', duration_seconds:304 }]

// ══════════════════════════════════════════════════════════════════════════════
// SOCIAL LISTENING
// ══════════════════════════════════════════════════════════════════════════════
export function SocialListening() {
  const { data, refetch } = useQuery({ queryKey: ['social-posts'], queryFn: () => socialApi.posts().then(r => r.data) })
  const { data: stats } = useQuery({ queryKey: ['social-stats'], queryFn: () => socialApi.stats().then(r => r.data) })
  const posts = data?.posts || DEMO_POSTS
  const PLT: Record<string, string> = { twitter: 'bg-gray-100 text-gray-700', facebook: 'bg-blue-100 text-blue-700', instagram: 'bg-pink-100 text-pink-700' }
  return (
    <div className="animate-slide space-y-4">
      <div className="flex items-center justify-between">
        <div><h2 className="font-display text-xl font-bold text-gray-900">Social Listening Engine</h2><p className="text-sm text-gray-500">Monitoring 18 keywords across X, Facebook, Instagram</p></div>
        <span className="bg-amber-50 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full">● 3 new today</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          {posts.map((p: any) => (
            <Card key={p.id} className="card-hover">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm text-gray-800">{p.author}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${PLT[p.platform] || 'bg-gray-100 text-gray-600'}`}>{p.platform}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">"{p.content}"</p>
              <div className="flex items-center gap-2">
                <button className="btn-primary text-xs py-1.5 px-3" onClick={() => toast.success('Lead added to pipeline!')}>+ Add to Pipeline</button>
                <button className="btn-ghost text-xs py-1.5 px-3 text-gray-500" onClick={() => toast('Post ignored')}>Ignore</button>
                <span className="ml-auto text-[10px] text-gray-400">Intent: {Math.round((p.intent_score || 0.85) * 100)}%</span>
              </div>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader title="Listening Stats" />
          {[['Posts scanned', (stats?.posts_scanned || 14822).toLocaleString()], ['Intent detected', stats?.intent_detected || 38, 'text-emerald-600'], ['Added to pipeline', stats?.added_to_pipeline || 22], ['Conversion rate', `${stats?.conversion_rate || 57.9}%`, 'text-purple-600'], ['Top platform', stats?.top_platform || 'Twitter'], ['Top keyword', `"${stats?.top_keyword || 'apartment Lekki'}"`]].map(([l, v, c]) => (
            <div key={String(l)} className="flex justify-between items-center py-2 border-b border-purple-50 last:border-0">
              <span className="text-xs text-gray-500">{l}</span>
              <span className={`text-sm font-bold ${c || 'text-gray-900'}`}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
const DEMO_POSTS = [{ id:1, platform:'twitter', author:'@tunde_lagos_real', content:'Finally relocating to Lagos in December! Need a good 2-bedroom in Lekki, not highway robbery. Budget ₦5–7M/yr', intent_score:0.88 }, { id:2, platform:'facebook', author:'Emeka O.', content:'Looking to buy land in Ibeju-Lekki for development. Near Dangote Refinery corridor. Who has something available?', intent_score:0.92 }, { id:3, platform:'instagram', author:'@adaeze.moves', content:'Apartment hunting in VI is stressing me out 😩 Need a 1-bed under ₦4M/yr. DM me!', intent_score:0.79 }]

// ══════════════════════════════════════════════════════════════════════════════
// AD GENERATOR
// ══════════════════════════════════════════════════════════════════════════════
export function AdGenerator() {
  const [form, setForm] = useState({ property_id: 1, platforms: ['Facebook','Instagram'] as string[], target_audience: 'High-net-worth individuals (Lagos)', tone: 'professional' })
  const [result, setResult] = useState<any>(null)
  const mut = useMutation({ mutationFn: (d: any) => adsApi.generate(d).then(r => r.data), onSuccess: (d) => { setResult(d); toast.success('Ad generated!') } })
  const togglePlatform = (p: string) => setForm(f => ({ ...f, platforms: f.platforms.includes(p) ? f.platforms.filter(x => x !== p) : [...f.platforms, p] }))
  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader title="📣 AI Ad Generator" />
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-gray-500 mb-1 block">Property listing</label>
            <select className="select" value={form.property_id} onChange={e => setForm(p => ({ ...p, property_id: Number(e.target.value) }))}>
              <option value={1}>4-Bed Duplex, Lekki Phase 1 — ₦185M</option>
              <option value={4}>Penthouse, Banana Island — ₦650M</option>
              <option value={3}>Land, Ibeju-Lekki — ₦45M</option>
            </select>
          </div>
          <div><label className="text-xs font-medium text-gray-500 mb-2 block">Target platforms</label>
            <div className="flex flex-wrap gap-2">
              {['Facebook','Instagram','TikTok','Google Ads'].map(p => (
                <button key={p} onClick={() => togglePlatform(p)} className={`text-xs px-3 py-1.5 rounded-full font-semibold border transition-all ${form.platforms.includes(p) ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-500 border-purple-100'}`}>{p}</button>
              ))}
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-500 mb-1 block">Target audience</label>
            <select className="select" value={form.target_audience} onChange={e => setForm(p => ({ ...p, target_audience: e.target.value }))}>
              <option>High-net-worth individuals (Lagos)</option><option>Young professionals 25–40</option><option>Diaspora investors</option><option>First-time buyers</option>
            </select>
          </div>
          <div><label className="text-xs font-medium text-gray-500 mb-1 block">Tone</label>
            <select className="select" value={form.tone} onChange={e => setForm(p => ({ ...p, tone: e.target.value }))}>
              <option value="professional">Professional & aspirational</option><option value="urgent">Urgent & FOMO</option><option value="informative">Informative & factual</option>
            </select>
          </div>
          <button className="btn-secondary w-full" onClick={() => mut.mutate(form)} disabled={mut.isPending}>
            {mut.isPending ? 'Generating…' : '✨ Generate Ad →'}
          </button>
        </div>
      </Card>
      <Card>
        <CardHeader title="Generated Ad" />
        {!result ? (
          <div className="space-y-3">
            {DEMO_ADS.map((a, i) => <DemoAd key={i} {...a} />)}
          </div>
        ) : (
          <div className="border border-purple-100 rounded-xl overflow-hidden">
            <div className="h-24 flex items-center justify-center text-4xl" style={{ background: 'linear-gradient(135deg, #EDE9FE 0%, #FEF3C7 100%)' }}>🏠</div>
            <div className="p-4">
              <h3 className="font-bold text-gray-900 mb-1">{result.headline}</h3>
              <p className="text-sm text-gray-600 mb-3 leading-relaxed">{result.body_copy}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">{form.platforms.map(p => <span key={p} className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-semibold">{p}</span>)}</div>
                <button className="text-xs font-semibold text-white bg-amber-400 px-3 py-1.5 rounded-full">{result.cta}</button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
function DemoAd({ emoji, bg, headline, body, platforms }: any) {
  return <div className="border border-purple-100 rounded-xl overflow-hidden"><div className={`h-14 flex items-center justify-center text-3xl ${bg}`}>{emoji}</div><div className="p-3"><div className="font-bold text-sm text-gray-900">{headline}</div><div className="text-xs text-gray-500 mt-1">{body}</div><div className="flex gap-1 mt-2">{platforms.map((p: string) => <span key={p} className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-semibold">{p}</span>)}</div></div></div>
}
const DEMO_ADS = [{ emoji:'🏠', bg:'bg-purple-50', headline:'Your Dream Home in Lekki Awaits', body:'Stunning 4-bed duplex in Lekki Phase 1. Prime location, modern finishes, 24/7 security. Only 2 units left.', platforms:['Facebook','Instagram'] }, { emoji:'🌿', bg:'bg-amber-50', headline:'Smart Investors Are Buying in Ibeju-Lekki Now', body:'500sqm near Dangote corridor. Projected 40% value growth in 3 years.', platforms:['Facebook','Google Ads'] }]

// ══════════════════════════════════════════════════════════════════════════════
// CONCIERGE AI
// ══════════════════════════════════════════════════════════════════════════════
const CONCIERGE_KB: Record<string, string> = {
  'invest': 'Ibeju-Lekki offers 35–45% projected appreciation over 3 years due to the Dangote Refinery corridor. Lekki Phase 2 and Sangotedo are strong mid-range picks.',
  'lekki vs ikoyi': 'Lekki wins on ROI and liquidity. Ikoyi wins on prestige and capital preservation. For rental yield: Lekki. For long-term asset: Ikoyi.',
  'rental yield': 'Victoria Island yields 7–9% residential, 10–12% commercial. Lekki averages 7.2%. Ibeju-Lekki land can yield 15%+ when developed.',
  'document': 'For Lagos property purchase you need: Certificate of Occupancy (C of O), Survey Plan, Deed of Assignment, Governor\'s Consent, and Land Information Certificate.',
  'land': 'Active land listings under ₦50M: 300sqm Ajah (₦28M), 500sqm Sangotedo (₦42M), 600sqm Ibeju-Lekki (₦35M). All have registered titles.',
}
export function ConciergeAI() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hello! I\'m your 24/7 property concierge for Lagos real estate. I can help with property searches, ROI calculations, neighbourhood comparisons, documentation guidance, and market insights. What can I help you with?' }])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = (msg?: string) => {
    const q = (msg || input).trim(); if (!q) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: q }])
    let reply = 'Great question! Based on current Lagos market data, I recommend focusing on the high-demand corridors: Lekki, Victoria Island, and the emerging Ibeju-Lekki zone for the best returns.'
    for (const [k, v] of Object.entries(CONCIERGE_KB)) { if (q.toLowerCase().includes(k)) { reply = v; break } }
    setTimeout(() => setMessages(m => [...m, { role: 'assistant', content: reply }]), 600)
  }

  const TOP_Q = ['Best areas to invest right now?', 'Lekki vs Ikoyi for buying?', 'What is rental yield in VI?', 'What documents do I need to buy land?', 'Find me land under ₦50M']

  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2 flex flex-col" style={{ height: '600px' }}>
        <div className="flex items-center gap-3 pb-4 border-b border-purple-100 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
          </div>
          <div><div className="font-semibold text-gray-900 text-sm">Property Concierge AI</div><div className="flex items-center gap-1.5 text-xs text-emerald-600"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />Always available</div></div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-purple-600 text-white rounded-br-sm' : 'bg-purple-50 text-gray-800 rounded-bl-sm'}`}>{m.content}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <div className="flex gap-2 mt-4 pt-4 border-t border-purple-100">
          <input className="input flex-1" placeholder="Ask about any Lagos property…" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          <button className="btn-primary px-4" onClick={() => send()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </Card>
      <div className="space-y-4">
        <Card><CardHeader title="Quick Questions" />
          <div className="space-y-2">
            {TOP_Q.map(q => (
              <button key={q} onClick={() => send(q)} className="w-full text-left text-xs text-gray-700 bg-purple-50 hover:bg-purple-100 px-3 py-2.5 rounded-xl transition-colors leading-relaxed">{q}</button>
            ))}
          </div>
        </Card>
        <Card><CardHeader title="Top Questions (Month)" />
          {[['Best ROI area in Lagos?', 312], ['Land cost in Ibeju-Lekki?', 289], ['Is Lekki Phase 1 good?', 201], ['Documents to buy land?', 178]].map(([q, c]) => (
            <div key={String(q)} className="flex items-start gap-2 py-2 border-b border-purple-50 last:border-0">
              <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-[10px] font-bold flex-shrink-0 mt-0.5">?</div>
              <div><div className="text-xs text-gray-700">{q}</div><div className="text-[10px] text-gray-400">{c} times asked</div></div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════════════════════════════════════════
export function Settings() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({ agency_name: user?.agency_name || 'EstateLink Lagos', phone: user?.phone || '+234 801 234 5678', whatsapp: '+234 901 000 1234', email: user?.email || 'hello@estatelink.ng' })
  const INTEGRATIONS = [['📱 WhatsApp Business API', true], ['📧 Email (SMTP)', true], ['📘 Meta Ads (Facebook/Instagram)', true], ['🔍 Google Ads', false], ['💬 SMS Gateway (Termii)', true], ['📱 TikTok Ads', false]]

  return (
    <div className="animate-slide grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-4">
        <Card>
          <CardHeader title="Agency Profile" />
          <div className="space-y-3">
            {[['Agency name', 'agency_name', 'text'], ['Phone', 'phone', 'tel'], ['WhatsApp Business', 'whatsapp', 'tel'], ['Email', 'email', 'email']].map(([l, k, t]) => (
              <div key={k}><label className="text-xs font-medium text-gray-500 mb-1 block">{l}</label>
                <input className="input" type={t} value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} />
              </div>
            ))}
            <button className="btn-primary w-full" onClick={() => toast.success('Settings saved!')}>Save Changes</button>
          </div>
        </Card>
        <Card>
          <CardHeader title="OpenAI Integration" />
          <p className="text-xs text-gray-500 mb-3">Connect your OpenAI API key to enable real AI responses in the chatbot and ad generator.</p>
          <div><label className="text-xs font-medium text-gray-500 mb-1 block">OpenAI API Key</label>
            <input className="input" type="password" placeholder="sk-…" />
          </div>
          <button className="btn-primary w-full mt-3" onClick={() => toast.success('API key saved!')}>Save API Key</button>
        </Card>
      </div>
      <Card>
        <CardHeader title="Integrations" />
        <div className="space-y-0">
          {INTEGRATIONS.map(([name, connected]) => (
            <div key={String(name)} className="flex items-center justify-between py-3 border-b border-purple-50 last:border-0">
              <span className="text-sm text-gray-700">{name}</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold flex items-center gap-1.5 ${connected ? 'text-emerald-600' : 'text-gray-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                  {connected ? 'Connected' : 'Not connected'}
                </span>
                {!connected && <button className="text-xs text-purple-600 font-semibold hover:underline">Connect</button>}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// Need import for Settings
import { useAuthStore } from '@/lib/store'
