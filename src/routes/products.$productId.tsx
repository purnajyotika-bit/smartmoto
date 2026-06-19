import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/products/$productId')({
  component: ProductDetailPage,
})

type ProductDetail = {
  products: {
    id: number; name: string; brand: string; partNumber: string | null
    price: number; originalPrice: number | null; stock: number
    rating: number | null; reviewCount: number | null
    image: string | null; description: string | null; shortDescription: string | null
    specifications: unknown; compatibleVehicles: unknown; tags: unknown
    isFeatured: boolean | null
  }
  categories: { id: number; name: string; slug: string } | null
}

export default function ProductDetailPage() {
  const { productId } = Route.useParams()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [related, setRelated] = useState<ProductDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [vinInput, setVinInput] = useState('')
  const [vinResult, setVinResult] = useState<Record<string, unknown> | null>(null)
  const [vinLoading, setVinLoading] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`/api/products?limit=50`).then(r => r.json()),
    ]).then(([products]) => {
      const arr = Array.isArray(products) ? products : []
      const found = arr.find((p: ProductDetail) => String(p.products.id) === productId)
      setProduct(found || null)
      setRelated(arr.filter((p: ProductDetail) => p.products.id !== Number(productId)).slice(0, 4))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [productId])

  const checkVIN = async () => {
    if (vinInput.length !== 17) return
    setVinLoading(true)
    try {
      const res = await fetch('/api/ai/vin-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vin: vinInput, partName: product?.products.name }),
      })
      setVinResult(await res.json())
    } finally {
      setVinLoading(false)
    }
  }

  const addToCart = async () => {
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-session-id': 'guest-session' },
      body: JSON.stringify({ productId: Number(productId), quantity: 1 }),
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="skeleton h-8 rounded w-1/3 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="skeleton h-96 rounded-xl" />
          <div className="space-y-4">
            <div className="skeleton h-6 rounded w-3/4" />
            <div className="skeleton h-4 rounded w-1/2" />
            <div className="skeleton h-10 rounded w-1/3" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-semibold text-slate-300">Product not found</h2>
        <Link to="/products" className="text-orange-400 hover:underline mt-4 block">← Back to Products</Link>
      </div>
    )
  }

  const p = product.products
  const specs = (typeof p.specifications === 'object' && p.specifications) ? p.specifications as Record<string, string> : {}
  const compatible = Array.isArray(p.compatibleVehicles) ? p.compatibleVehicles as string[] : []
  const tags = Array.isArray(p.tags) ? p.tags as string[] : []
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0

  const compat = vinResult as Record<string, unknown> | null
  const compatResult = compat?.compatibility as Record<string, unknown> | null
  const vehicleData = compat?.vehicle as Record<string, unknown> | null

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <nav className="text-sm text-slate-500 mb-6">
        <Link to="/" className="hover:text-orange-400">Home</Link> /
        <Link to="/products" className="hover:text-orange-400 mx-1">Products</Link> /
        <span className="text-slate-300 ml-1">{p.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <img src={p.image || '/placeholder.png'} alt={p.name} className="w-full h-96 object-cover" />
        </div>

        {/* Details */}
        <div>
          <div className="text-orange-400 text-sm font-medium mb-2">{product.categories?.name} • {p.brand}</div>
          <h1 className="text-2xl font-bold text-white mb-2">{p.name}</h1>
          {p.partNumber && <div className="text-slate-500 text-sm mb-4">Part #: <span className="font-mono text-slate-300">{p.partNumber}</span></div>}

          <div className="flex items-center gap-3 mb-4">
            <div className="flex text-yellow-400">{'★'.repeat(Math.round(p.rating || 0))}{'☆'.repeat(5 - Math.round(p.rating || 0))}</div>
            <span className="text-slate-400 text-sm">({p.reviewCount} reviews)</span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <span className="text-4xl font-extrabold text-white">₹{p.price.toLocaleString('en-IN')}</span>
            {p.originalPrice && (
              <>
                <span className="text-xl text-slate-500 line-through">₹{p.originalPrice.toLocaleString('en-IN')}</span>
                <span className="bg-red-500 text-white text-sm font-bold px-2 py-1 rounded-full">-{discount}%</span>
              </>
            )}
          </div>

          <p className="text-slate-400 mb-6 leading-relaxed">{p.shortDescription}</p>

          <div className="flex items-center gap-4 mb-6">
            <span className={`text-sm font-medium ${p.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {p.stock > 0 ? `✓ In Stock (${p.stock} available)` : '✗ Out of Stock'}
            </span>
          </div>

          <div className="flex gap-3 mb-8">
            <button
              onClick={addToCart}
              disabled={p.stock === 0}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3 rounded-xl font-bold text-lg transition-colors"
            >
              {addedToCart ? '✓ Added to Cart!' : '🛒 Add to Cart'}
            </button>
            <Link to="/cart" className="bg-slate-800 hover:bg-slate-700 text-white py-3 px-5 rounded-xl font-semibold transition-colors">
              View Cart
            </Link>
          </div>

          {/* Compatible Vehicles */}
          {compatible.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-4">
              <h3 className="font-semibold text-slate-200 mb-3 text-sm">🚗 Compatible Vehicles</h3>
              <div className="flex flex-wrap gap-2">
                {compatible.map((v, i) => (
                  <span key={i} className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-xs border border-slate-700">{v}</span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((t, i) => (
                <span key={i} className="bg-orange-500/10 text-orange-400 border border-orange-500/30 px-3 py-1 rounded-full text-xs">{t}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Specifications */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Product Details</h2>
          <p className="text-slate-400 leading-relaxed mb-6">{p.description}</p>
          {Object.keys(specs).length > 0 && (
            <>
              <h3 className="font-semibold text-slate-200 mb-4">Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400 text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="text-slate-200 text-sm font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* VIN Compatibility Checker */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🔍</span>
            <div>
              <h3 className="font-bold text-white">VIN Compatibility</h3>
              <span className="ai-badge">AI Powered</span>
            </div>
          </div>
          <p className="text-slate-400 text-sm mb-4">Enter your 17-character VIN to verify this part is compatible with your vehicle.</p>
          <input
            type="text"
            placeholder="Enter VIN (17 chars)"
            value={vinInput}
            onChange={e => setVinInput(e.target.value.toUpperCase())}
            maxLength={17}
            className="w-full bg-slate-800 border border-slate-700 text-slate-100 px-3 py-2.5 rounded-lg font-mono text-sm focus:outline-none focus:border-orange-500 mb-3 transition-colors"
          />
          <button
            onClick={checkVIN}
            disabled={vinLoading || vinInput.length !== 17}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2.5 rounded-lg font-semibold text-sm transition-colors"
          >
            {vinLoading ? 'Checking...' : 'Check Compatibility'}
          </button>

          {vinResult && (
            <div className="mt-4 p-4 bg-slate-800 rounded-lg">
              {vehicleData && (
                <div className="mb-3">
                  <div className="text-xs text-slate-400 mb-1">Detected Vehicle</div>
                  <div className="text-sm font-semibold text-slate-200">{vehicleData.year as string} {vehicleData.make as string} {vehicleData.model as string}</div>
                </div>
              )}
              {compatResult && (
                <div className={`flex items-center gap-2 text-sm font-semibold ${(compatResult.isCompatible as boolean) ? 'text-green-400' : 'text-red-400'}`}>
                  {(compatResult.isCompatible as boolean) ? '✓ Compatible' : '✗ Not Compatible'}
                  <span className="text-slate-400 font-normal">({compatResult.confidenceScore as number}% confidence)</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map(item => (
              <Link key={item.products.id} to="/products/$productId" params={{ productId: String(item.products.id) }}
                className="bg-slate-900 border border-slate-800 hover:border-orange-500/50 rounded-xl overflow-hidden group transition-all hover:-translate-y-1">
                <img src={item.products.image || '/placeholder.png'} alt={item.products.name} className="w-full h-32 object-cover" />
                <div className="p-3">
                  <div className="text-xs text-orange-400 mb-1">{item.products.brand}</div>
                  <div className="text-sm font-semibold text-slate-200 group-hover:text-orange-400 line-clamp-2 mb-2">{item.products.name}</div>
                  <div className="text-base font-bold text-white">₹{item.products.price.toLocaleString('en-IN')}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
