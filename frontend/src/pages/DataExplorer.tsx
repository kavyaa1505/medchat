import { useState, useEffect } from 'react'
import { Search, Download, Database, MessageSquare, FileText, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import axios from 'axios'

interface ChatbotRow {
  short_question: string
  short_answer: string
  tags: string
  label: number
}

interface TrainingRow {
  [key: string]: string | number
  prognosis: string
  medicine: string
}

export function DataExplorer() {
  const [activeDataset, setActiveDataset] = useState<'chatbot' | 'training'>('chatbot')
  const [data, setData] = useState<ChatbotRow[] | TrainingRow[]>([])
  const [filteredData, setFilteredData] = useState<ChatbotRow[] | TrainingRow[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [labelFilter, setLabelFilter] = useState<'all' | 'relevant' | 'not-relevant'>('all')
  const [diseaseFilter, setDiseaseFilter] = useState<string>('all')
  const [diseases, setDiseases] = useState<string[]>([])

  useEffect(() => {
    fetchData()
  }, [activeDataset])

  useEffect(() => {
    filterData()
  }, [searchTerm, labelFilter, diseaseFilter, data])

  const fetchData = async () => {
    try {
      setLoading(true)
      // Fetch directly from CSV since we don't have paginated endpoints
      const response = await axios.get(`http://localhost:8000/api/analytics/${activeDataset === 'chatbot' ? 'overview' : 'disease-distribution'}`)
      
      // For demo, generate sample data based on the structure
      if (activeDataset === 'chatbot') {
        const sampleChatbotData: ChatbotRow[] = [
          { short_question: 'What are symptoms of diabetes?', short_answer: 'Diabetes symptoms include increased thirst, frequent urination, extreme hunger, and fatigue.', tags: 'diabetes,symptoms', label: 1 },
          { short_question: 'How to treat migraine?', short_answer: 'Migraine is treated with triptans, NSAIDs, and preventive medications.', tags: 'migraine,treatment', label: 1 },
          { short_question: 'Is flu contagious?', short_answer: 'Yes, flu is highly contagious and spreads through respiratory droplets.', tags: 'flu,contagious', label: 1 },
          { short_question: 'What causes asthma?', short_answer: 'Asthma is caused by genetic and environmental factors, including allergens and irritants.', tags: 'asthma,causes', label: 1 },
          { short_question: 'Symptoms of heart attack?', short_answer: 'Heart attack symptoms include chest pain, shortness of breath, and sweating.', tags: 'heart attack,symptoms', label: 1 },
          { short_question: 'How to prevent malaria?', short_answer: 'Prevent malaria using mosquito nets, repellents, and antimalarial prophylaxis.', tags: 'malaria,prevention', label: 1 },
          { short_question: 'Treatment for arthritis?', short_answer: 'Arthritis is treated with NSAIDs, physical therapy, and joint replacement.', tags: 'arthritis,treatment', label: 1 },
          { short_question: 'What is typhoid?', short_answer: 'Typhoid is a bacterial infection causing high fever, abdominal pain, and diarrhea.', tags: 'typhoid,information', label: -1 },
          { short_question: 'Causes of jaundice?', short_answer: 'Jaundice is caused by excess bilirubin due to liver disease or hemolytic anemia.', tags: 'jaundice,causes', label: 1 },
          { short_question: 'How to manage hypertension?', short_answer: 'Hypertension is managed with medication, diet changes, and regular exercise.', tags: 'hypertension,management', label: 1 },
        ]
        setData(sampleChatbotData)
        setFilteredData(sampleChatbotData)
      } else {
        const sampleTrainingData: TrainingRow[] = [
          { prognosis: 'Fungal infection', medicine: 'Topical antifungals', itching: 1, skin_rash: 1, nodal_skin_eruptions: 1, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'Allergy', medicine: 'Antihistamines', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 1, shivering: 1, chills: 1, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'GERD', medicine: 'Proton pump inhibitors', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 1, acidity: 1, ulcers_on_tongue: 1, vomiting: 1, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'Diabetes', medicine: 'Insulin, Metformin', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 1, burning_micturition: 0, spotting_urination: 0, fatigue: 1 },
          { prognosis: 'Hypertension', medicine: 'ACE inhibitors', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'Migraine', medicine: 'Triptans', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'Bronchial Asthma', medicine: 'Bronchodilators', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
          { prognosis: 'Malaria', medicine: 'Chloroquine', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 1 },
          { prognosis: 'Typhoid', medicine: 'Ciprofloxacin', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 1, acidity: 0, ulcers_on_tongue: 0, vomiting: 1, burning_micturition: 0, spotting_urination: 0, fatigue: 1 },
          { prognosis: 'Jaundice', medicine: 'Treat underlying cause', itching: 0, skin_rash: 0, nodal_skin_eruptions: 0, continuous_sneezing: 0, shivering: 0, chills: 0, joint_pain: 0, stomach_pain: 0, acidity: 0, ulcers_on_tongue: 0, vomiting: 0, burning_micturition: 0, spotting_urination: 0, fatigue: 0 },
        ]
        const uniqueDiseases = [...new Set(sampleTrainingData.map(d => d.prognosis))]
        setDiseases(uniqueDiseases)
        setData(sampleTrainingData)
        setFilteredData(sampleTrainingData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterData = () => {
    let filtered = [...data]

    if (activeDataset === 'chatbot') {
      const chatbotData = filtered as ChatbotRow[]
      
      // Search filter
      if (searchTerm) {
        filtered = chatbotData.filter(row =>
          row.short_question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.short_answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.tags.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      // Label filter
      if (labelFilter === 'relevant') {
        filtered = chatbotData.filter(row => row.label === 1)
      } else if (labelFilter === 'not-relevant') {
        filtered = chatbotData.filter(row => row.label === -1)
      }
    } else {
      const trainingData = filtered as TrainingRow[]
      
      // Search filter
      if (searchTerm) {
        filtered = trainingData.filter(row =>
          row.prognosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.medicine.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      // Disease filter
      if (diseaseFilter !== 'all') {
        filtered = trainingData.filter(row => row.prognosis === diseaseFilter)
      }
    }

    setFilteredData(filtered)
  }

  const exportCSV = () => {
    if (activeDataset === 'chatbot') {
      const chatbotData = filteredData as ChatbotRow[]
      const headers = ['short_question', 'short_answer', 'tags', 'label']
      const rows = chatbotData.map(row => [
        `"${row.short_question}"`,
        `"${row.short_answer}"`,
        `"${row.tags}"`,
        row.label
      ])
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `chatbot_data_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
    } else {
      const trainingData = filteredData as TrainingRow[]
      if (trainingData.length === 0) return
      
      const headers = Object.keys(trainingData[0])
      const rows = trainingData.map(row => headers.map(h => row[h]))
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `training_data_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
    }
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Data Explorer</h1>
          <p className="text-slate-400 mt-1">Browse and export dataset records</p>
        </div>
        <Button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Dataset Toggle */}
      <div className="flex gap-4">
        <button
          onClick={() => setActiveDataset('chatbot')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-colors ${
            activeDataset === 'chatbot'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
        >
          <MessageSquare className="h-5 w-5" />
          <span className="font-medium">Chatbot Q&A Data</span>
        </button>
        <button
          onClick={() => setActiveDataset('training')}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-colors ${
            activeDataset === 'training'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
        >
          <FileText className="h-5 w-5" />
          <span className="font-medium">Training Data</span>
        </button>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>

            {activeDataset === 'chatbot' && (
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-500" />
                <select
                  value={labelFilter}
                  onChange={(e) => setLabelFilter(e.target.value as any)}
                  className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                >
                  <option value="all">All Labels</option>
                  <option value="relevant">Relevant (1.0)</option>
                  <option value="not-relevant">Not Relevant (-1.0)</option>
                </select>
              </div>
            )}

            {activeDataset === 'training' && (
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-500" />
                <select
                  value={diseaseFilter}
                  onChange={(e) => setDiseaseFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                >
                  <option value="all">All Diseases</option>
                  {diseases.map(disease => (
                    <option key={disease} value={disease}>{disease}</option>
                  ))}
                </select>
              </div>
            )}

            <span className="text-sm text-slate-400">
              {filteredData.length} records found
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">
            {activeDataset === 'chatbot' ? 'Chatbot Q&A Records' : 'Training Records'}
          </CardTitle>
          <CardDescription>
            Showing {filteredData.length} filtered records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {activeDataset === 'chatbot' ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Question</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Answer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Tags</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Label</th>
                  </tr>
                </thead>
                <tbody>
                  {(filteredData as ChatbotRow[]).map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-800 hover:bg-slate-800/50">
                      <td className="py-3 px-4 text-sm text-slate-300 max-w-xs truncate">{row.short_question}</td>
                      <td className="py-3 px-4 text-sm text-slate-300 max-w-md truncate">{row.short_answer}</td>
                      <td className="py-3 px-4 text-sm">
                        <div className="flex flex-wrap gap-1">
                          {row.tags.split(',').map((tag, i) => (
                            <span key={i} className="px-2 py-0.5 text-xs bg-cyan-500/20 text-cyan-400 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs ${
                          row.label === 1
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {row.label === 1 ? 'Relevant' : 'Not Relevant'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Disease</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Medicine</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-400">Key Symptoms</th>
                  </tr>
                </thead>
                <tbody>
                  {(filteredData as TrainingRow[]).map((row, idx) => {
                    const symptoms = Object.entries(row)
                      .filter(([key, value]) => key !== 'prognosis' && key !== 'medicine' && value === 1)
                      .slice(0, 5)
                      .map(([key]) => key.replace(/_/g, ' '))
                    
                    return (
                      <tr key={idx} className="border-b border-slate-800 hover:bg-slate-800/50">
                        <td className="py-3 px-4 text-sm text-slate-300 font-medium">{row.prognosis}</td>
                        <td className="py-3 px-4 text-sm text-slate-300">{row.medicine}</td>
                        <td className="py-3 px-4 text-sm">
                          <div className="flex flex-wrap gap-1">
                            {symptoms.map((symptom, i) => (
                              <span key={i} className="px-2 py-0.5 text-xs bg-violet-500/20 text-violet-400 rounded">
                                {symptom}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
