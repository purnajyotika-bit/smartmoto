import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/maintenance')({
  component: MaintenancePage,
})

type MaintenanceResult = {
  riskLevel: string
  overallHealthScore: number
  predictedMaintenance: Array<{ component: string; urgency: string; estimatedCostINR: { min: number; max: number }; dueInKm: number; dueInDays: number; description: string }>
  partsToReplace: Array<{ partName: string; category: string; urgency: string; lifespan: string }>
  maintenanceTips: string[]
  estimatedAnnualCostINR: number
  summary: string
}

const vehicleTypes = ['Car', 'SUV', 'Bike', 'Scooter', 'Truck', 'Van', 'EV']
const fuelTypes = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const popularMakes = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda', 'Toyota', 'Bajaj', 'Hero', 'TVS', 'Royal Enfield']

const riskColors: Record<string, string> = {
  Low: 'text-green-400 bg-green-500/10 border-green-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  High: 'text-red-400 bg-red-500/10 border-red-500/30',
  Critical: 'text-red-600 bg-red-600/10 border-red-600/30',
}

const urgencyColors: Record<string, string> = {
  Immediate: 'bg-red-500/20 text-red-400',
  Soon: 'bg-amber-500/20 text-amber-400',
  Scheduled: 'bg-green-500/20 text-green-400',
}

export default function MaintenancePage() {
  const [form, setForm] = useState({
    vehicleType: 'Car',
    make: 'Maruti Suzuki',
    model: '',
    vehicleAge: '',
    mileage: '',
    fuelType: 'Petrol',
    lastServiceDate: '',
    issues: '',
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<MaintenanceResult | null>(null)
  const [error, setError] = useState('')

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const analyze = async () => {
    if (!form.vehicleAge || !form.mileage) { setError('Please fill in vehicle age and mileage.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await fetch('/api/ai/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setResult(await res.json())
    } catch {
      setError('Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <div className="ai-badge mb-4">Predictive AI</div>
        <h1 className="text-3xl font-bold text-white mb-3">Predictive Maintenance Analyzer</h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Enter your vehicle details and let AI predict upcoming maintenance needs, estimate costs, and recommend parts before breakdowns happen.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sticky top-24">
            <h2 className="font-bold text-white mb-5">Vehicle Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Vehicle Type</label>
                <div className="flex flex-wrap gap-2">
                  {vehicleTypes.map(t => (
                    <button key={t} onClick={() => update('vehicleType', t)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${form.vehicleType === t ? 'bg-orange-500 border-orange-500 text-white font-semibold' : 'border-slate-700 text-slate-400 hover:border-orange-500/50'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Brand / Make</label>
                <select value={form.make} onChange={e => update('make', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500">
                  {popularMakes.map(m => <option key={m}>{m}</option>)}
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Model</label>
                <input type="text" value={form.model} onChange={e => update('model', e.target.value)} placeholder="e.g., Swift, Activa, Nexon"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Age (years) *</label>
                  <input type="number" value={form.vehicleAge} onChange={e => update('vehicleAge', e.target.value)} placeholder="e.g., 5" min="0" max="30"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Mileage (km) *</label>
                  <input type="number" value={form.mileage} onChange={e => update('mileage', e.target.value)} placeholder="e.g., 45000" min="0"
                    className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Fuel Type</label>
                <div className="flex flex-wrap gap-2">
                  {fuelTypes.map(t => (
                    <button key={t} onClick={() => update('fuelType', t)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${form.fuelType === t ? 'bg-orange-500 border-orange-500 text-white font-semibold' : 'border-slate-700 text-slate-400 hover:border-orange-500/50'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Last Service Date</label>
                <input type="date" value={form.lastServiceDate} onChange={e => update('lastServiceDate', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500" />
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">Known Issues (optional)</label>
                <textarea value={form.issues} onChange={e => update('issues', e.target.value)} placeholder="Describe any known problems..." rows={3}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>

              {error && <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-xs">{error}</div>}

              <button onClick={analyze} disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-colors">
                {loading ? '🔍 Analyzing...' : '📊 Analyze Maintenance Needs'}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {!result && !loading ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
              <div className="text-6xl mb-4">🔮</div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">Predict Your Vehicle's Needs</h3>
              <p className="text-slate-500 text-sm mb-6">Fill in vehicle details to get an AI-powered maintenance forecast</p>
              <div className="grid grid-cols-2 gap-3 text-left max-w-sm mx-auto">
                {[
                  '🔋 Battery health prediction',
                  '🛞 Tyre wear analysis',
                  '🛢️ Oil change schedule',
                  '🛑 Brake pad life estimate',
                  '💰 Annual cost forecast',
                  '⚠️ Failure risk assessment',
                ].map((f, i) => (
                  <div key={i} className="text-sm text-slate-400">{f}</div>
                ))}
              </div>
            </div>
          ) : loading ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
              <div className="text-5xl mb-4 animate-spin">⚙️</div>
              <p className="text-slate-300 font-semibold mb-2">AI is analyzing your vehicle...</p>
              <p className="text-slate-500 text-sm">Checking {form.make} {form.model} with {form.mileage}km mileage</p>
            </div>
          ) : result && (
            <div className="space-y-5">
              {/* Health Score */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-white">Vehicle Health Report</h2>
                  <span className={`text-sm font-bold px-3 py-1 rounded-full border ${riskColors[result.riskLevel] || 'text-slate-400'}`}>
                    {result.riskLevel} Risk
                  </span>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative w-20 h-20">
                    <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#1e293b" strokeWidth="3" />
                      <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray={`${result.overallHealthScore}, 100`} />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">{result.overallHealthScore}</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">{result.overallHealthScore}/100</div>
                    <div className="text-slate-400 text-sm">Overall Health Score</div>
                    <div className="text-slate-400 text-sm mt-1">Est. Annual Cost: <span className="text-orange-400 font-semibold">₹{result.estimatedAnnualCostINR?.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
                {result.summary && <p className="text-slate-400 text-sm leading-relaxed">{result.summary}</p>}
              </div>

              {/* Predicted Maintenance */}
              {result.predictedMaintenance && result.predictedMaintenance.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                  <h3 className="font-bold text-white mb-4">📋 Upcoming Maintenance</h3>
                  <div className="space-y-3">
                    {result.predictedMaintenance.map((item, i) => (
                      <div key={i} className="bg-slate-800 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-slate-200 text-sm">{item.component}</div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${urgencyColors[item.urgency] || 'bg-slate-700 text-slate-300'}`}>
                            {item.urgency}
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs mb-2">{item.description}</p>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="bg-slate-700 rounded p-2">
                            <div className="text-slate-500">Due in km</div>
                            <div className="text-slate-200 font-semibold">{item.dueInKm?.toLocaleString('en-IN')}</div>
                          </div>
                          <div className="bg-slate-700 rounded p-2">
                            <div className="text-slate-500">Due in days</div>
                            <div className="text-slate-200 font-semibold">{item.dueInDays}</div>
                          </div>
                          <div className="bg-slate-700 rounded p-2">
                            <div className="text-slate-500">Est. Cost</div>
                            <div className="text-orange-400 font-semibold">₹{item.estimatedCostINR?.min?.toLocaleString('en-IN')}+</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Parts to Replace */}
              {result.partsToReplace && result.partsToReplace.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                  <h3 className="font-bold text-white mb-4">🔩 Parts Needing Replacement</h3>
                  <div className="space-y-2">
                    {result.partsToReplace.map((part, i) => (
                      <div key={i} className="flex items-center justify-between bg-slate-800 rounded-lg px-4 py-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-200">{part.partName}</div>
                          <div className="text-xs text-slate-500">{part.category} • Lifespan: {part.lifespan}</div>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${urgencyColors[part.urgency] || 'bg-slate-700 text-slate-300'}`}>
                          {part.urgency}
                        </span>
                      </div>
                    ))}
                  </div>
                  <a href="/products" className="mt-4 block text-center bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
                    Shop Replacement Parts →
                  </a>
                </div>
              )}

              {/* Maintenance Tips */}
              {result.maintenanceTips && result.maintenanceTips.length > 0 && (
                <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-4">
                  <h3 className="font-bold text-violet-400 mb-3 text-sm">💡 AI Maintenance Tips</h3>
                  <ul className="space-y-2">
                    {result.maintenanceTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className="text-violet-400 mt-0.5">•</span>{tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
