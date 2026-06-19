import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef } from 'react'

export const Route = createFileRoute('/part-finder')({
  component: PartFinderPage,
})

type AnalysisResult = {
  vehicleId?: { make: string; model: string; variant: string; year: number; type: string; confidence: number }
  partId?: { name: string; category: string; compatibleWith: string[]; condition: string }
  damage?: { components: string[]; severity: string; estimatedCostINR: { min: number; max: number }; partsNeeded: string[] }
  recommendedParts?: Array<{ name: string; category: string; priority: string }>
  summary?: string
}

export default function PartFinderPage() {
  const [image, setImage] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) { setError('Please upload an image file.'); return }
    setImageFile(file)
    setError('')
    setResult(null)
    const reader = new FileReader()
    reader.onload = e => setImage(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const analyzeImage = async () => {
    if (!imageFile || !image) return
    setAnalyzing(true)
    setError('')
    try {
      const base64 = image.split(',')[1]
      const res = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: imageFile.type }),
      })
      if (!res.ok) throw new Error('Analysis failed')
      setResult(await res.json())
    } catch {
      setError('AI analysis failed. Please try again with a clearer image.')
    } finally {
      setAnalyzing(false)
    }
  }

  const reset = () => { setImage(null); setImageFile(null); setResult(null); setError('') }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="ai-badge mb-4">Vision AI</div>
        <h1 className="text-3xl font-bold text-white mb-3">AI Part Finder & Damage Detection</h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Upload a photo of your vehicle or spare part. Our AI identifies the vehicle, detects damaged components, estimates repair costs, and recommends replacement parts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div>
          <div
            onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => !image && fileRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${dragOver ? 'border-orange-500 bg-orange-500/5' : image ? 'border-slate-700 cursor-default' : 'border-slate-700 hover:border-orange-500/50 hover:bg-slate-900/50'}`}
          >
            {image ? (
              <div>
                <img src={image} alt="Uploaded" className="w-full rounded-xl mb-4 max-h-64 object-contain" />
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={analyzeImage}
                    disabled={analyzing}
                    className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors"
                  >
                    {analyzing ? '🔍 Analyzing...' : '🔍 Analyze with AI'}
                  </button>
                  <button onClick={reset} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-lg font-semibold transition-colors">
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12">
                <div className="text-6xl mb-4">📸</div>
                <p className="text-slate-300 font-semibold mb-2">Drop image here or click to upload</p>
                <p className="text-slate-500 text-sm">Supports JPG, PNG, WebP</p>
                <p className="text-slate-500 text-xs mt-1">Vehicle photos, spare part images, damage photos</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          </div>

          {error && <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm">{error}</div>}

          {analyzing && (
            <div className="mt-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-violet-600 rounded-full animate-pulse flex items-center justify-center text-sm">🤖</div>
                <div className="text-sm text-slate-300">AI analyzing your image...</div>
              </div>
              <div className="space-y-2">
                {['Detecting vehicle make & model', 'Identifying parts', 'Checking for damage', 'Generating recommendations'].map((step, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-500">
                    <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* What can it detect */}
          {!result && !analyzing && (
            <div className="mt-6 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h3 className="font-semibold text-slate-200 text-sm mb-3">What AI can identify from photos:</h3>
              <div className="space-y-2 text-sm text-slate-400">
                <div className="flex items-start gap-2"><span>🚗</span><span>Vehicle make, model, variant, and year</span></div>
                <div className="flex items-start gap-2"><span>🔩</span><span>Spare part identification and compatibility</span></div>
                <div className="flex items-start gap-2"><span>💥</span><span>Damaged components and severity assessment</span></div>
                <div className="flex items-start gap-2"><span>💰</span><span>Repair cost estimates in INR</span></div>
                <div className="flex items-start gap-2"><span>🛒</span><span>Recommended replacement parts</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div>
          {!result ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center h-full flex flex-col items-center justify-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">AI Analysis Results</h3>
              <p className="text-slate-500 text-sm">Upload an image and click "Analyze with AI" to see detailed results</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Vehicle ID */}
              {result.vehicleId?.make && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span>🚗</span>
                    <h3 className="font-semibold text-white">Vehicle Identified</h3>
                    <span className="ml-auto text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full">
                      {result.vehicleId.confidence}% confidence
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-slate-800 rounded-lg p-2">
                      <div className="text-slate-400 text-xs">Make</div>
                      <div className="text-slate-200 font-medium">{result.vehicleId.make}</div>
                    </div>
                    <div className="bg-slate-800 rounded-lg p-2">
                      <div className="text-slate-400 text-xs">Model</div>
                      <div className="text-slate-200 font-medium">{result.vehicleId.model}</div>
                    </div>
                    <div className="bg-slate-800 rounded-lg p-2">
                      <div className="text-slate-400 text-xs">Year</div>
                      <div className="text-slate-200 font-medium">{result.vehicleId.year}</div>
                    </div>
                    <div className="bg-slate-800 rounded-lg p-2">
                      <div className="text-slate-400 text-xs">Type</div>
                      <div className="text-slate-200 font-medium">{result.vehicleId.type}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Part ID */}
              {result.partId?.name && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span>🔩</span>
                    <h3 className="font-semibold text-white">Part Identified</h3>
                  </div>
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Part Name</span>
                      <span className="text-slate-200 font-medium">{result.partId.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Category</span>
                      <span className="text-slate-200">{result.partId.category}</span>
                    </div>
                    {result.partId.condition && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">Condition</span>
                        <span className="text-amber-400">{result.partId.condition}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Damage Detection */}
              {result.damage?.components && result.damage.components.length > 0 && (
                <div className="bg-slate-900 border border-red-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span>⚠️</span>
                    <h3 className="font-semibold text-white">Damage Detected</h3>
                    <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-semibold ${result.damage.severity === 'Severe' ? 'bg-red-500/20 text-red-400' : result.damage.severity === 'Moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      {result.damage.severity}
                    </span>
                  </div>
                  <div className="mb-3">
                    <div className="text-xs text-slate-400 mb-1">Damaged Components:</div>
                    <div className="flex flex-wrap gap-1">
                      {result.damage.components.map((c, i) => (
                        <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/30 text-xs px-2 py-0.5 rounded-full">{c}</span>
                      ))}
                    </div>
                  </div>
                  {result.damage.estimatedCostINR && (
                    <div className="bg-slate-800 rounded-lg p-3 text-sm">
                      <div className="text-slate-400 text-xs mb-1">Estimated Repair Cost</div>
                      <div className="text-white font-bold text-lg">₹{result.damage.estimatedCostINR.min.toLocaleString('en-IN')} – ₹{result.damage.estimatedCostINR.max.toLocaleString('en-IN')}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Recommended Parts */}
              {result.recommendedParts && result.recommendedParts.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span>🛒</span>
                    <h3 className="font-semibold text-white">Recommended Parts</h3>
                  </div>
                  <div className="space-y-2">
                    {result.recommendedParts.map((part, i) => (
                      <div key={i} className="flex items-center justify-between bg-slate-800 rounded-lg px-3 py-2">
                        <div>
                          <div className="text-sm text-slate-200 font-medium">{part.name}</div>
                          <div className="text-xs text-slate-500">{part.category}</div>
                        </div>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${part.priority === 'High' ? 'bg-red-500/20 text-red-400' : part.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'}`}>
                          {part.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                  <a href="/products" className="mt-3 block text-center bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-semibold transition-colors">
                    Find These Parts →
                  </a>
                </div>
              )}

              {/* Summary */}
              {result.summary && (
                <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-4 text-sm text-slate-300 leading-relaxed">
                  <span className="text-violet-400 font-semibold">AI Summary: </span>{result.summary}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
