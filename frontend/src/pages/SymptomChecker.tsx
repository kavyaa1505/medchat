import { useState, useEffect } from 'react'
import { Search, Check, Stethoscope, Activity, Pill, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { symptomsApi } from '@/lib/api'
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

interface SymptomGroup {
  [category: string]: string[]
}

interface SymptomData {
  symptoms: string[]
  grouped: SymptomGroup
  total: number
}

interface Prediction {
  disease: string
  match_score: number
  medicine: string
  matched_symptoms: string[]
}

export function SymptomChecker() {
  const [symptomData, setSymptomData] = useState<SymptomData | null>(null)
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    fetchSymptoms()
  }, [])

  const fetchSymptoms = async () => {
    try {
      setLoading(true)
      const response = await symptomsApi.getAllSymptoms()
      setSymptomData(response.data)
    } catch (error) {
      console.error('Error fetching symptoms:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    )
  }

  const handleCheckDiseases = async () => {
    if (selectedSymptoms.length === 0) return
    
    try {
      setChecking(true)
      const response = await symptomsApi.predict(selectedSymptoms)
      setPredictions(response.data.predictions)
    } catch (error) {
      console.error('Error predicting diseases:', error)
    } finally {
      setChecking(false)
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      neurological: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
      gastrointestinal: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      dermatological: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      respiratory: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      cardiovascular: 'bg-red-500/20 text-red-400 border-red-500/30',
      musculoskeletal: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      urinary_reproductive: 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30',
      general: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    }
    return colors[category] || colors.general
  }

  const formatCategoryName = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  const filteredSymptoms = (symptoms: string[]) => {
    if (!searchTerm) return symptoms
    return symptoms.filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  }

  const getRadarData = () => {
    if (!predictions.length || !symptomData) return []
    
    const topPrediction = predictions[0]
    return symptomData.symptoms.map(symptom => ({
      symptom: symptom.replace(/_/g, ' '),
      selected: selectedSymptoms.includes(symptom) ? 1 : 0,
      matched: topPrediction.matched_symptoms.includes(symptom) ? 0.7 : 0,
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Symptom Selector */}
      <div className="w-1/2 flex flex-col border-r border-slate-800 bg-slate-950">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-cyan-500/10 rounded-lg">
              <Stethoscope className="h-6 w-6 text-cyan-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Symptom Checker</h1>
              <p className="text-sm text-slate-400">Select symptoms to predict diseases</p>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search symptoms..."
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {symptomData?.grouped && Object.entries(symptomData.grouped).map(([category, symptoms]) => {
            const filtered = filteredSymptoms(symptoms)
            if (filtered.length === 0) return null
            
            return (
              <Card key={category} className="bg-slate-900/50 border-slate-800">
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-semibold px-3 py-1 rounded-full inline-block border ${getCategoryColor(category)}`}>
                    {formatCategoryName(category)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {filtered.map(symptom => (
                      <label
                        key={symptom}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                          selectedSymptoms.includes(symptom)
                            ? 'bg-cyan-500/20 border border-cyan-500/30'
                            : 'bg-slate-800 hover:bg-slate-700 border border-transparent'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center ${
                          selectedSymptoms.includes(symptom)
                            ? 'bg-cyan-500'
                            : 'border border-slate-500'
                        }`}>
                          {selectedSymptoms.includes(symptom) && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedSymptoms.includes(symptom)}
                          onChange={() => handleSymptomToggle(symptom)}
                          className="hidden"
                        />
                        <span className={`text-sm ${
                          selectedSymptoms.includes(symptom) ? 'text-cyan-400' : 'text-slate-300'
                        }`}>
                          {symptom.replace(/_/g, ' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-slate-400">
              {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''} selected
            </span>
          </div>
          <Button
            onClick={handleCheckDiseases}
            disabled={selectedSymptoms.length === 0 || checking}
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl disabled:opacity-50"
          >
            {checking ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Analyzing...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Check Diseases
              </div>
            )}
          </Button>
        </div>
      </div>

      {/* Results Panel */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-2xl font-bold text-white">Prediction Results</h2>
          <p className="text-slate-400">Top disease matches based on selected symptoms</p>
        </div>

        {predictions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <Stethoscope className="h-16 w-16 text-slate-700 mb-4" />
            <p className="text-slate-500">Select symptoms and click "Check Diseases" to see predictions</p>
          </div>
        ) : (
          <>
            {/* Prediction Cards */}
            <div className="space-y-4">
              {predictions.map((prediction, index) => (
                <Card key={prediction.disease} className={`bg-slate-900/50 border-slate-800 ${
                  index === 0 ? 'ring-1 ring-cyan-500/30' : ''
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          index === 0 ? 'bg-cyan-500/20' : index === 1 ? 'bg-violet-500/20' : 'bg-slate-700'
                        }`}>
                          <span className={`text-lg font-bold ${
                            index === 0 ? 'text-cyan-500' : index === 1 ? 'text-violet-500' : 'text-slate-400'
                          }`}>
                            #{index + 1}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">{prediction.disease}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Pill className="h-4 w-4 text-emerald-500" />
                            <span className="text-sm text-emerald-400">{prediction.medicine}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-2xl font-bold ${
                          prediction.match_score > 0.7 ? 'text-emerald-400' :
                          prediction.match_score > 0.4 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {Math.round(prediction.match_score * 100)}%
                        </span>
                        <p className="text-xs text-slate-500">Match Score</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            prediction.match_score > 0.7 ? 'bg-emerald-500' :
                            prediction.match_score > 0.4 ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${prediction.match_score * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Matched Symptoms */}
                    <div>
                      <p className="text-sm text-slate-400 mb-2">Matched Symptoms:</p>
                      <div className="flex flex-wrap gap-2">
                        {prediction.matched_symptoms.length > 0 ? (
                          prediction.matched_symptoms.map(symptom => (
                            <span
                              key={symptom}
                              className="px-2 py-1 text-xs bg-cyan-500/20 text-cyan-400 rounded"
                            >
                              {symptom.replace(/_/g, ' ')}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">No direct symptom matches</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Radar Chart */}
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Symptom Match Visualization</CardTitle>
                <CardDescription>
                  Radar chart showing selected symptoms (glow) vs predicted disease matches
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={getRadarData().slice(0, 20)}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="symptom" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <PolarRadiusAxis angle={90} domain={[0, 1]} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Radar
                        name="Selected"
                        dataKey="selected"
                        stroke="#06b6d4"
                        fill="#06b6d4"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Matched"
                        dataKey="matched"
                        stroke="#8b5cf6"
                        fill="#8b5cf6"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        labelStyle={{ color: '#f1f5f9' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-400 font-medium">Medical Disclaimer</p>
                <p className="text-xs text-amber-300/80 mt-1">
                  This tool is for educational purposes only and should not replace professional medical advice. 
                  Always consult a qualified healthcare provider for diagnosis and treatment.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
