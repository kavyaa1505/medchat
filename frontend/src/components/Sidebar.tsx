import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, MessageSquare, Stethoscope, Database, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Chatbot', href: '/chatbot', icon: MessageSquare },
  { name: 'Symptom Checker', href: '/symptom-checker', icon: Stethoscope },
  { name: 'Data Explorer', href: '/explorer', icon: Database },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <div className="flex flex-col w-64 bg-slate-900 border-r border-slate-800">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        <div className="p-2 bg-cyan-500/10 rounded-lg">
          <Activity className="h-6 w-6 text-cyan-500" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white">DiseaseAware</h1>
          <p className="text-xs text-slate-400">Health Analytics Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              )}
            >
              <item.icon className={cn('h-5 w-5', isActive && 'text-cyan-400')} />
              <span className="font-medium">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-4">
          <p className="text-xs text-slate-400 mb-2">System Status</p>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm text-emerald-400">Operational</span>
          </div>
        </div>
      </div>
    </div>
  )
}
