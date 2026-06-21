import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

import AppLayout from '@/components/layout/AppLayout'
import { Login, Register } from '@/pages/Auth'
import Dashboard from '@/pages/Dashboard'
import Leads from '@/pages/Leads'
import {
  CRMPipeline,
  Properties,
  Chatbot,
  Valuation,
  Analytics,
  InvestorMode,
  VoiceAgent,
  SocialListening,
  AdGenerator,
  ConciergeAI,
  Settings,
} from '@/pages/OtherPages'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<AppLayout />}>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/leads"      element={<Leads />} />
            <Route path="/crm"        element={<CRMPipeline />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/chatbot"    element={<Chatbot />} />
            <Route path="/valuation"  element={<Valuation />} />
            <Route path="/voice"      element={<VoiceAgent />} />
            <Route path="/social"     element={<SocialListening />} />
            <Route path="/ads"        element={<AdGenerator />} />
            <Route path="/concierge"  element={<ConciergeAI />} />
            <Route path="/analytics"  element={<Analytics />} />
            <Route path="/investor"   element={<InvestorMode />} />
            <Route path="/settings"   element={<Settings />} />
          </Route>

          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: 'DM Sans, system-ui, sans-serif',
            border: '1px solid #EDE9FE',
          },
          success: { iconTheme: { primary: '#7C3AED', secondary: '#fff' } },
        }}
      />
    </QueryClientProvider>
  )
}
