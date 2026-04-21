import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { analyticsApi } from '@/lib/api'
import { Activity, Database, Microscope, MessageSquare, Loader2 } from 'lucide-react'

interface OverviewStats {
  total_qa_pairs: number
  total_diseases: number
  total_symptoms: number
  relevant_qa_ratio: number
  top_tags: { tag: string; count: number }[]
}

interface DiseaseDistribution {
  disease: string
  count: number
}

interface HeatmapData {
  symptoms: string[]
  diseases: string[]
  data: { symptom: string; disease: string; count: number }[]
}

interface TopTag {
  tag: string
  count: number
}

interface QARelevance {
  name: string
  value: number
  fill: string
}

interface RadarData {
  disease: string
  symptoms: string[]
  values: number[]
}

const COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899']

export function Dashboard() {
  const [stats, setStats] = useState<OverviewStats | null>(null)
  const [diseaseDistribution, setDiseaseDistribution] = useState<DiseaseDistribution[]>([])
  const [heatmapData, setHeatmapData] = useState<HeatmapData | null>(null)
  const [topTags, setTopTags] = useState<TopTag[]>([])
  const [qaRelevance, setQaRelevance] = useState<QARelevance[]>([])
  const [radarData, setRadarData] = useState<RadarData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [
        overviewRes,
        distributionRes,
        heatmapRes,
        tagsRes,
        relevanceRes,
        radarRes,
      ] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getDiseaseDistribution(),
        analyticsApi.getSymptomHeatmap(),
        analyticsApi.getTopTags(),
        analyticsApi.getQARelevance(),
        analyticsApi.getSymptomDiseaseRadar(),
      ])

      setStats(overviewRes.data)
      setDiseaseDistribution(distributionRes.data.slice(0, 20))
      setHeatmapData(heatmapRes.data)
      setTopTags(tagsRes.data.slice(0, 20))
      setQaRelevance(relevanceRes.data)
      setRadarData(radarRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGradientColor = (index: number, total: number) => {
    const ratio = index / total
    const r = Math.round(6 + (139 - 6) * ratio)
    const g = Math.round(182 + (92 - 182) * ratio)
    const b = Math.round(212 + (246 - 212) * ratio)
    return `rgb(${r}, ${g}, ${b})`
  }

  const formatRadarChartData = () => {
    if (!radarData.length) return []
    
    const allSymptoms = new Set<string>()
    radarData.forEach(d => d.symptoms.forEach(s => allSymptoms.add(s)))
    const symptomsArray = Array.from(allSymptoms).slice(0, 8)
    
    return symptomsArray.map(symptom => {
      const entry: Record<string, number | string> = { symptom }
      radarData.slice(0, 5).forEach(disease => {
        const idx = disease.symptoms.indexOf(symptom)
        entry[disease.disease] = idx >= 0 ? disease.values[idx] : 0
      })
      return entry
    })
  }

  const renderHeatmap = () => {
    if (!heatmapData) return null
    
    const maxCount = Math.max(...heatmapData.data.map(d => d.count))
    
    return (
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${heatmapData.diseases.length + 1}, minmax(0, 1fr))` }}>
        <div className="text-xs font-medium text-slate-400">Symptom</div>
        {heatmapData.diseases.map(d => (
          <div key={d} className="text-xs font-medium text-slate-400 text-center truncate">{d.slice(0, 8)}</div>
        ))}
        {heatmapData.symptoms.map(symptom => (
          <>
            <div key={`label-${symptom}`} className="text-xs text-slate-300 py-1 truncate">{symptom}</div>
            {heatmapData.diseases.map(disease => {
              const cell = heatmapData.data.find(d => d.symptom === symptom && d.disease === disease)
              const intensity = cell ? cell.count / maxCount : 0
              return (
                <div
                  key={`${symptom}-${disease}`}
                  className="h-6 rounded flex items-center justify-center text-xs"
                  style={{
                    backgroundColor: `rgba(6, 182, 212, ${0.1 + intensity * 0.9})`,
                    color: intensity > 0.5 ? 'white' : 'rgba(6, 182, 212, 0.8)'
                  }}
                  title={`${symptom} in ${disease}: ${cell?.count || 0}`}
                >
                  {cell?.count || 0}
                </div>
              )
            })}
          </>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-slate-400 mt-1">Comprehensive disease awareness analytics</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl">
                <MessageSquare className="h-6 w-6 text-cyan-500" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Total Q&A Pairs</p>
                <p className="text-2xl font-bold text-white">{stats?.total_qa_pairs.toLocaleString() || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-violet-500/10 rounded-xl">
                <Activity className="h-6 w-6 text-violet-500" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Diseases Covered</p>
                <p className="text-2xl font-bold text-white">{stats?.total_diseases || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl">
                <Microscope className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Symptoms Tracked</p>
                <p className="text-2xl font-bold text-white">{stats?.total_symptoms || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-xl">
                <Database className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Chatbot Accuracy</p>
                <p className="text-2xl font-bold text-white">{((stats?.relevant_qa_ratio || 0) * 100).toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disease Distribution Bar Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Top 20 Diseases by Training Samples</CardTitle>
            <CardDescription>Distribution of disease cases in training dataset</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={diseaseDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="disease"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {diseaseDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={getGradientColor(index, diseaseDistribution.length)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* QA Relevance Pie Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Q&A Relevance Distribution</CardTitle>
            <CardDescription>Relevant vs Not Relevant Q&A pairs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={qaRelevance}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {qaRelevance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Tags Horizontal Bar Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Top 20 Disease/Symptom Tags</CardTitle>
            <CardDescription>Most frequently mentioned tags in chatbot data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topTags} layout="horizontal" margin={{ top: 20, right: 30, left: 40, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                  <YAxis dataKey="tag" type="category" width={100} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {topTags.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={getGradientColor(index, topTags.length)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Radar Chart */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Disease vs Symptom Radar</CardTitle>
            <CardDescription>Top diseases plotted against co-occurring symptoms</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={formatRadarChartData()}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="symptom" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 'auto']} tick={{ fill: '#64748b', fontSize: 10 }} />
                  {radarData.slice(0, 5).map((disease, index) => (
                    <Radar
                      key={disease.disease}
                      name={disease.disease}
                      dataKey={disease.disease}
                      stroke={COLORS[index % COLORS.length]}
                      fill={COLORS[index % COLORS.length]}
                      fillOpacity={0.1}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Row 3 - Heatmap */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Symptom-Disease Co-occurrence Heatmap</CardTitle>
          <CardDescription>Frequency of symptom occurrence across diseases (Top 15 each)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {renderHeatmap()}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
