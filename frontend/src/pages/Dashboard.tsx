// import { useQuery } from '@tanstack/react-query'
// import { analyticsApi, leadsApi } from '@/lib/api'
// import { StatCard, Card, CardHeader, LeadAvatar, ScoreBadge, IntentBar, StatusDot, Spinner } from '@/components/ui'
// import { formatNaira, getScoreLabel } from '@/lib/utils'
// import { Link } from 'react-router-dom'
// import {
//   BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
//   XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
// } from 'recharts'

// const PURPLE = '#7C3AED'
// const AMBER  = '#F59E0B'
// const PIE_COLORS = ['#7C3AED', '#A78BFA', '#F59E0B', '#C4B5FD']

// export default function Dashboard() {
//   const { data: stats, isLoading } = useQuery({
//     queryKey: ['dashboard'],
//     queryFn: () => analyticsApi.dashboard().then(r => r.data),
//     refetchInterval: 30_000,
//   })

//   const { data: leadsData } = useQuery({
//     queryKey: ['leads-hot'],
//     queryFn: () => leadsApi.list({ limit: 5, status: 'hot' }).then(r => r.data),
//   })

//   if (isLoading) {
//     return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
//   }

//   const weeklyData = stats?.weekly_leads || [
//     { date: 'Mon', count: 42 }, { date: 'Tue', count: 65 }, { date: 'Wed', count: 38 },
//     { date: 'Thu', count: 80 }, { date: 'Fri', count: 74 }, { date: 'Sat', count: 92 }, { date: 'Sun', count: 55 },
//   ]

//   const pieData = [
//     { name: 'Buyers', value: stats?.lead_types?.buyer || 45 },
//     { name: 'Renters', value: stats?.lead_types?.renter || 28 },
//     { name: 'Investors', value: stats?.lead_types?.investor || 18 },
//     { name: 'Commercial', value: stats?.lead_types?.commercial || 9 },
//   ]

//   const hotLeads = leadsData?.items || DEMO_LEADS

//   return (
//     <div className="space-y-5 animate-slide">
//       {/* KPI row */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard label="Total Leads" value={(stats?.total_leads || 1284).toLocaleString()}
//           change="18% this month" changeUp icon={<IcoUsers />} iconClass="bg-purple-100 text-purple-600" />
//         <StatCard label="Hot Leads" value={stats?.hot_leads || 87}
//           change={`${stats?.hot_leads_new_today || 9} new today`} changeUp icon={<IcoFire />} iconClass="bg-amber-100 text-amber-600" />
//         <StatCard label="Properties" value={stats?.total_properties || 246}
//           change={`${stats?.properties_new_this_week || 12} this week`} changeUp icon={<IcoBuilding />} iconClass="bg-emerald-100 text-emerald-600" />
//         <StatCard label="Revenue MTD" value={formatNaira(stats?.revenue_mtd || 84_000_000)}
//           change={`${stats?.revenue_change_pct || 23}% vs last month`} changeUp icon={<IcoNaira />} iconClass="bg-violet-100 text-violet-600" />
//       </div>

//       {/* Charts row */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//         <Card className="lg:col-span-2">
//           <CardHeader title="Lead Activity — Last 7 Days" />
//           <ResponsiveContainer width="100%" height={180}>
//             <BarChart data={weeklyData} barCategoryGap="35%">
//               <CartesianGrid strokeDasharray="3 3" stroke="#F3F0FF" />
//               <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
//               <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
//               <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #EDE9FE', fontSize: 12 }} />
//               <Bar dataKey="count" radius={[5, 5, 0, 0]}>
//                 {weeklyData.map((_: any, i: number) => (
//                   <Cell key={i} fill={i === weeklyData.length - 2 ? PURPLE : '#EDE9FE'} />
//                 ))}
//               </Bar>
//             </BarChart>
//           </ResponsiveContainer>
//         </Card>

//         <Card>
//           <CardHeader title="Leads by Type" />
//           <ResponsiveContainer width="100%" height={140}>
//             <PieChart>
//               <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={66} dataKey="value" paddingAngle={3}>
//                 {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
//               </Pie>
//               <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #EDE9FE', fontSize: 12 }} />
//             </PieChart>
//           </ResponsiveContainer>
//           <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
//             {pieData.map((item, i) => (
//               <div key={item.name} className="flex items-center gap-1.5 text-xs text-gray-500">
//                 <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i] }} />
//                 {item.name} {item.value}%
//               </div>
//             ))}
//           </div>
//         </Card>
//       </div>

//       {/* Leads + Activity */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//         <Card>
//           <CardHeader title="Hot Leads Today" action={<Link to="/leads">View all →</Link>} />
//           <div className="space-y-1">
//             {hotLeads.map((lead: any) => (
//               <div key={lead.id} className="flex items-center justify-between py-2.5 border-b border-purple-50 last:border-0">
//                 <div className="flex items-center gap-3">
//                   <LeadAvatar name={lead.full_name} />
//                   <div>
//                     <div className="text-sm font-semibold text-gray-800">{lead.full_name}</div>
//                     <div className="text-xs text-gray-400">
//                       {lead.preferred_location} · {lead.budget_max ? formatNaira(lead.budget_max) : '—'}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <IntentBar score={lead.intent_score} />
//                   <ScoreBadge score={lead.intent_score} />
//                 </div>
//               </div>
//             ))}
//           </div>
//         </Card>

//         <Card>
//           <CardHeader title="Recent Activity" />
//           <div className="space-y-0">
//             {ACTIVITY.map((item, i) => (
//               <div key={i} className="flex items-start gap-3 py-2.5 border-b border-purple-50 last:border-0">
//                 <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0 mt-0.5 ${item.iconBg}`}>
//                   {item.icon}
//                 </div>
//                 <div>
//                   <div className="text-xs text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.text }} />
//                   <div className="text-[10px] text-gray-400 mt-0.5">{item.time}</div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </Card>
//       </div>
//     </div>
//   )
// }

// // ── Demo data ────────────────────────────────────────────────────────────────
// const DEMO_LEADS = [
//   { id: 1, full_name: 'Adewale Okonkwo',   intent_score: 92, preferred_location: 'Lekki',        budget_max: 120_000_000 },
//   { id: 2, full_name: 'Emeka Anyanwu',     intent_score: 96, preferred_location: 'Banana Island', budget_max: 500_000_000 },
//   { id: 3, full_name: 'Chidi Madu',        intent_score: 85, preferred_location: 'Ibeju-Lekki',   budget_max: 50_000_000  },
//   { id: 4, full_name: 'Funmilayo Olawale', intent_score: 78, preferred_location: 'Victoria Island', budget_max: 6_000_000  },
//   { id: 5, full_name: 'Ngozi Kalu',        intent_score: 63, preferred_location: 'Lagos Island',  budget_max: 200_000_000 },
// ]

// const ACTIVITY = [
//   { icon: '👤', iconBg: 'bg-purple-100', text: 'New lead captured — <b>Adewale Okonkwo</b> via WhatsApp chatbot', time: '2 min ago' },
//   { icon: '📞', iconBg: 'bg-amber-100',  text: 'Voice AI qualified <b>Chidi Madu</b> — forwarded to agent', time: '14 min ago' },
//   { icon: '🏠', iconBg: 'bg-emerald-100', text: 'Inspection booked — 4-bed duplex, Lekki Phase 1', time: '1 hr ago' },
//   { icon: '📡', iconBg: 'bg-purple-100', text: 'Social listener detected <b>3</b> purchase-intent posts on X', time: '2 hrs ago' },
//   { icon: '📣', iconBg: 'bg-amber-100',  text: 'AI Ad published to Meta — Banana Island listing', time: '3 hrs ago' },
// ]

// // ── Icons ────────────────────────────────────────────────────────────────────
// function IcoUsers()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> }
// function IcoFire()     { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg> }
// function IcoBuilding() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> }
// function IcoNaira()    { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> }



// import { useEffect } from "react";
// import { api } from "@/api";

// export default function Dashboard() {
//   useEffect(() => {
//     api("/ping").then(console.log).catch(console.error);
//   }, []);

//   return <div>Dashboard</div>;
// }

import { useEffect } from "react";

const BASE_URL = "https://estate-link-production.up.railway.app";

export default function Dashboard() {
  useEffect(() => {
    fetch(BASE_URL + "/ping")
      .then((res) => res.json())
      .then(console.log)
      .catch(console.error);
  }, []);

  return <div>Dashboard working</div>;
}