import { Routes, Route } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './pages/Dashboard'
import { Chatbot } from './pages/Chatbot'
import { SymptomChecker } from './pages/SymptomChecker'
import { DataExplorer } from './pages/DataExplorer'

function App() {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/chatbot" element={<Chatbot />} />
          <Route path="/symptom-checker" element={<SymptomChecker />} />
          <Route path="/explorer" element={<DataExplorer />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
