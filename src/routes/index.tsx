import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const aiFeatures = [
  { icon: '🔍', title: 'AI Part Finder', desc: 'Upload a photo — AI identifies your vehicle and recommends parts', href: '/part-finder', badge: 'Vision AI' },
  { icon: '🔧', title: 'AI Mechanic', desc: '24/7 chatbot diagnoses problems and recommends repairs', href: '/ai-mechanic', badge: 'Claude AI' },
  { icon: '🚗', title: 'VIN Compatibility', desc: 'Verify part compatibility using your VIN number instantly', href: '/vin-check', badge: 'Smart Check' },
  { icon: '📊', title: 'Predictive Maintenance', desc: 'Predict upcoming service needs based on mileage & age', href: '/maintenance', badge: 'Predictive AI' },
  { icon: '💬', title: 'Damage Detection', desc: 'Upload damage photos — AI estimates repair costs', href: '/part-finder', badge: 'Vision AI' },
  { icon: '📈', title: 'Analytics Dashboard', desc: 'Sales forecasting, inventory optimization, market trends', href: '/dashboard', badge: 'Analytics' },
]

const categories = [
  { icon: '⚙️', name: 'Engine Parts', count: '2,400+' },
  { icon: '🛑', name: 'Brakes & Clutch', count: '1,800+' },
  { icon: '⚡', name: 'Electrical', count: '3,200+' },
  { icon: '🔵', name: 'Tyres & Wheels', count: '1,500+' },
  { icon: '🚗', name: 'Suspension', count: '900+' },
  { icon: '🔋', name: 'EV Components', count: '650+' },
  { icon: '🏍️', name: 'Bike Parts', count: '2,100+' },
  { icon: '❄️', name: 'Cooling System', count: '780+' },
]

const stats = [
  { value: '50,000+', label: 'Parts in Stock' },
  { value: '500+', label: 'Trusted Brands' },
  { value: '2M+', label: 'Happy Customers' },
  { value: '99.2%', label: 'Compatibility Accuracy' },
]

const vehicleTypes = [
  { icon: '🚗', label: 'Cars' },
  { icon: '🏍️', label: 'Bikes' },
  { icon: '🚛', label: 'Trucks' },
  { icon: '🔋', label: 'EVs' },
  { icon: '🚌', label: 'Commercial' },
]

type Product = {
  products: {
    id: number
    name: string
    brand: string
    price: number
    originalPrice: number | null
    rating: number | null
    reviewCount: number | null
    image: string | null
    shortDescription: string | null
    isFeatured: boolean | null
    tags: unknown
  }
  categories: { name: string } | null
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/products?featured=true&limit=6')
      .then((r) => r.json())
      .then((data) => {
        setFeaturedProducts(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-20 px-4">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-96 h-96 bg-orange-500 rounded-full filter blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-violet-500 rounded-full filter blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-12">
            <div className="ai-badge mb-4">🤖 AI-Powered Automotive Marketplace</div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
              Find the Right Part,{' '}
              <span className="gradient-text">Every Time</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-8">
              India's smartest automotive marketplace powered by Computer Vision, Claude AI, and Predictive Analytics. Upload a photo, describe a problem, or scan your VIN.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 inline-block"
              >
                Browse Parts
              </Link>
              <Link
                to="/ai-mechanic"
                className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 inline-block"
              >
                🤖 Talk to AI Mechanic
              </Link>
            </div>
          </div>

          {/* Vehicle Type Pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {vehicleTypes.map((v) => (
              <span key={v.label} className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-full text-sm font-medium text-slate-300 hover:border-orange-400 hover:text-orange-400 cursor-pointer transition-colors">
                {v.icon} {v.label}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-center">
                <div className="text-2xl font-extrabold gradient-text">{s.value}</div>
                <div className="text-slate-400 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Grid */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Powered by Cutting-Edge AI</h2>
            <p className="text-slate-400">Advanced AI tools that make finding and maintaining your vehicle parts effortless</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aiFeatures.map((f) => (
              <Link
                key={f.title}
                to={f.href as '/part-finder' | '/ai-mechanic' | '/vin-check' | '/maintenance' | '/dashboard'}
                className="bg-slate-900 border border-slate-800 hover:border-orange-500/50 rounded-xl p-6 group card-hover block"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{f.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-white group-hover:text-orange-400 transition-colors">{f.title}</h3>
                      <span className="ai-badge">{f.badge}</span>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Shop by Category</h2>
              <p className="text-slate-400">50,000+ genuine parts across all categories</p>
            </div>
            <Link to="/products" className="text-orange-400 hover:text-orange-300 font-semibold text-sm">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((c) => (
              <Link
                key={c.name}
                to="/products"
                className="bg-slate-900 border border-slate-800 hover:border-orange-500/50 rounded-xl p-5 text-center group card-hover block"
              >
                <div className="text-4xl mb-3">{c.icon}</div>
                <div className="font-semibold text-slate-200 group-hover:text-orange-400 transition-colors text-sm">{c.name}</div>
                <div className="text-slate-500 text-xs mt-1">{c.count} parts</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Featured Products</h2>
              <p className="text-slate-400">Top-rated parts from trusted brands</p>
            </div>
            <Link to="/products" className="text-orange-400 hover:text-orange-300 font-semibold text-sm">
              View All →
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="skeleton h-48 w-full" />
                  <div className="p-4 space-y-3">
                    <div className="skeleton h-4 rounded w-3/4" />
                    <div className="skeleton h-3 rounded w-1/2" />
                    <div className="skeleton h-6 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔧</div>
              <h3 className="text-xl font-semibold text-slate-300 mb-2">No products yet</h3>
              <p className="text-slate-500 mb-6">Seed the database to see products</p>
              <button
                onClick={() => {
                  fetch('/api/seed', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: 'seed-autoparts-2024' }) })
                    .then(() => window.location.reload())
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Load Sample Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((item) => (
                <ProductCard key={item.products.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 bg-gradient-to-r from-orange-500/10 via-slate-900 to-violet-500/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Not sure which part you need?
          </h2>
          <p className="text-slate-400 text-lg mb-8">
            Upload a photo of your vehicle or damaged part — our AI instantly identifies it and finds compatible replacements.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/part-finder"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 inline-block"
            >
              📸 Upload & Identify
            </Link>
            <Link
              to="/vin-check"
              className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-8 py-4 rounded-xl font-bold text-lg transition-all inline-block"
            >
              🔍 Check VIN Compatibility
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function ProductCard({ item }: { item: Product }) {
  const { products: p, categories: cat } = item
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0
  const tags = Array.isArray(p.tags) ? p.tags : []

  return (
    <Link to="/products/$productId" params={{ productId: String(p.id) }} className="block">
      <div className="bg-slate-900 border border-slate-800 hover:border-orange-500/50 rounded-xl overflow-hidden group card-hover">
        <div className="relative h-48 bg-slate-800 flex items-center justify-center">
          <img src={p.image || '/placeholder.png'} alt={p.name} className="h-full w-full object-cover" />
          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              -{discount}%
            </span>
          )}
          {p.isFeatured && (
            <span className="absolute top-3 right-3 ai-badge">⭐ Featured</span>
          )}
        </div>
        <div className="p-4">
          <div className="text-xs text-orange-400 font-medium mb-1">{cat?.name || 'Auto Parts'} • {p.brand}</div>
          <h3 className="font-semibold text-slate-200 group-hover:text-orange-400 transition-colors line-clamp-2 text-sm mb-2">
            {p.name}
          </h3>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex text-yellow-400 text-xs">
              {'★'.repeat(Math.round(p.rating || 0))}{'☆'.repeat(5 - Math.round(p.rating || 0))}
            </div>
            <span className="text-slate-500 text-xs">({p.reviewCount || 0})</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-bold text-white">₹{p.price.toLocaleString('en-IN')}</span>
              {p.originalPrice && (
                <span className="text-slate-500 text-xs line-through ml-2">₹{p.originalPrice.toLocaleString('en-IN')}</span>
              )}
            </div>
            <button className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}
