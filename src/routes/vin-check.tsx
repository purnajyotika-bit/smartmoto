import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/vin-check')({
  component: VINCheckPage,
})

type VINResult = {
  vin: string
  vehicle?: { make: string; model: string; year: number; country: string; manufacturer: string; bodyType: string; engineType: string; fuelType: string; transmission: string }
  compatibility?: { isCompatible: boolean; confidenceScore: number; compatibilityNotes: string; warnings: string[]; alternativeParts: string[] }
  maintenanceSchedule?: { nextServiceDue: string; recommendedServices: string[]; criticalAlerts: string[] }
  summary?: string
}

const sampleVINs = ['1HGBH41JXMN109186', 'WBAFR7C57BC602580', 'MALC581BLJM012345']

export default function VINCheckPage() {
  const [vin, setVin] = useState('')
  const [partName, setPartName] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<VINResult | null>(null)
  const [error, setError] = useState('')

  const checkVIN = async () => {
    if (vin.length !== 17) { setError('VIN must be exactly 17 characters.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await fetch('/api/ai/vin-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vin, partName }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setResult(data)
    } catch {
      setError('Failed to check VIN. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <div className="ai-badge mb-4">AI VIN Decoder</div>
        <h1 className="text-3xl font-bold text-white mb-3">Vehicle Compatibility Checker</h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Enter your 17-character VIN to decode vehicle details and verify part compatibility. Prevent wrong purchases with AI-powered compatibility verification.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">VIN Number <span className="text-orange-400">*</span></label>
            <input
              type="text"
              value={vin}
              onChange={e => setVin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              maxLength={17}
              placeholder="17-character VIN"
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-4 py-3 rounded-xl font-mono text-sm focus:outline-none focus:border-orange-500 transition-colors"
            />
            <div className="flex justify-between mt-1">
              <span className={`text-xs ${vin.length === 17 ? 'text-green-400' : 'text-slate-500'}`}>{vin.length}/17 characters</span>
              {vin.length === 17 && <span className="text-xs text-green-400">✓ Valid length</span>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Part to Check (optional)</label>
            <input
              type="text"
              value={partName}
              onChange={e => setPartName(e.target.value)}
              placeholder="e.g., Bosch Brake Pads"
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={checkVIN}
            disabled={loading || vin.length !== 17}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-8 py-3 rounded-xl font-bold transition-colors"
          >
            {loading ? '🔍 Checking...' : '🔍 Check VIN'}
          </button>
          <div className="text-sm text-slate-500">
            Try sample VINs:{' '}
            {sampleVINs.map((v, i) => (
              <button key={i} onClick={() => setVin(v)} className="text-orange-400 hover:underline mr-2 font-mono text-xs">{v.slice(0, 8)}...</button>
            ))}
          </div>
        </div>

        {error && <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm">{error}</div>}
      </div>

      {/* VIN Format Guide */}
      {!result && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
          <h3 className="font-semibold text-slate-200 mb-3 text-sm">Understanding VIN Structure</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
            {[
              { positions: '1-3', label: 'Manufacturer', color: 'bg-orange-500/20 text-orange-400' },
              { positions: '4-8', label: 'Vehicle Desc', color: 'bg-blue-500/20 text-blue-400' },
              { positions: '9', label: 'Check Digit', color: 'bg-green-500/20 text-green-400' },
              { positions: '10', label: 'Model Year', color: 'bg-violet-500/20 text-violet-400' },
              { positions: '11', label: 'Plant Code', color: 'bg-amber-500/20 text-amber-400' },
              { positions: '12-17', label: 'Serial No.', color: 'bg-red-500/20 text-red-400' },
            ].map(v => (
              <div key={v.positions} className={`${v.color} rounded-lg p-2 text-center`}>
                <div className="font-bold">{v.positions}</div>
                <div className="text-xs opacity-80">{v.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-5">
          {/* Vehicle Info */}
          {result.vehicle && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🚗</span>
                <h2 className="text-xl font-bold text-white">Vehicle Decoded</h2>
                <span className="ml-auto ai-badge">VIN Verified</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(result.vehicle).map(([key, val]) => (
                  <div key={key} className="bg-slate-800 rounded-lg p-3">
                    <div className="text-xs text-slate-400 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                    <div className="text-sm font-semibold text-slate-200">{val || 'N/A'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compatibility */}
          {result.compatibility && (
            <div className={`bg-slate-900 border rounded-xl p-5 ${result.compatibility.isCompatible ? 'border-green-500/40' : 'border-red-500/40'}`}>
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-3xl ${result.compatibility.isCompatible ? 'text-green-400' : 'text-red-400'}`}>
                  {result.compatibility.isCompatible ? '✅' : '❌'}
                </span>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {result.compatibility.isCompatible ? 'Compatible' : 'Not Compatible'}
                  </h2>
                  <div className="text-sm text-slate-400">Confidence: {result.compatibility.confidenceScore}%</div>
                </div>
              </div>
              {result.compatibility.compatibilityNotes && (
                <p className="text-slate-300 text-sm mb-3">{result.compatibility.compatibilityNotes}</p>
              )}
              {result.compatibility.warnings && result.compatibility.warnings.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mb-3">
                  <div className="text-amber-400 font-semibold text-sm mb-1">⚠️ Warnings</div>
                  <ul className="text-amber-300 text-sm list-disc list-inside space-y-1">
                    {result.compatibility.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Maintenance Schedule */}
          {result.maintenanceSchedule && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">📅</span>
                <h2 className="text-xl font-bold text-white">Maintenance Schedule</h2>
              </div>
              {result.maintenanceSchedule.criticalAlerts && result.maintenanceSchedule.criticalAlerts.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-3">
                  <div className="text-red-400 font-semibold text-sm mb-1">🚨 Critical Alerts</div>
                  <ul className="text-red-300 text-sm list-disc list-inside space-y-1">
                    {result.maintenanceSchedule.criticalAlerts.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              )}
              {result.maintenanceSchedule.recommendedServices && result.maintenanceSchedule.recommendedServices.length > 0 && (
                <div>
                  <div className="text-slate-400 text-sm mb-2">Recommended Services</div>
                  <ul className="space-y-1">
                    {result.maintenanceSchedule.recommendedServices.map((s, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="text-orange-400">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Summary */}
          {result.summary && (
            <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-4 text-sm text-slate-300 leading-relaxed">
              <span className="text-violet-400 font-semibold">AI Summary: </span>{result.summary}
            </div>
          )}

          <button onClick={() => { setResult(null); setVin(''); setPartName('') }} className="text-orange-400 hover:underline text-sm">
            ← Check another VIN
          </button>
        </div>
      )}
    </div>
  )
}
