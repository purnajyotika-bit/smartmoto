import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/products')({
  component: ProductsPage,
})

type Product = {
  products: {
    id: number; name: string; brand: string; price: number; originalPrice: number | null
    rating: number | null; reviewCount: number | null; image: string | null
    shortDescription: string | null; stock: number; tags: unknown; isFeatured: boolean | null
  }
  categories: { id: number; name: string; slug: string } | null
}

type Category = { id: number; name: string; slug: string; icon: string | null }

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState('')
  const [sortBy, setSortBy] = useState('featured')

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (sortBy === 'featured') params.set('featured', 'true')
    params.set('limit', '24')
    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then(data => { setProducts(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [search, sortBy])

  const filtered = selectedCat
    ? products.filter(p => p.categories?.slug === selectedCat)
    : products

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.products.price - b.products.price
    if (sortBy === 'price-desc') return b.products.price - a.products.price
    if (sortBy === 'rating') return (b.products.rating || 0) - (a.products.rating || 0)
    return 0
  })

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Automotive Parts Catalog</h1>
        <p className="text-slate-400">50,000+ genuine parts for cars, bikes, trucks, and EVs</p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search parts, brands, models..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-100 px-4 py-3 pl-10 rounded-xl focus:outline-none focus:border-orange-500 transition-colors"
          />
          <span className="absolute left-3 top-3.5 text-slate-500">🔍</span>
        </div>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-slate-100 px-4 py-3 rounded-xl focus:outline-none focus:border-orange-500"
        >
          <option value="featured">Featured First</option>
          <option value="rating">Top Rated</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <Link to="/part-finder" className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2 whitespace-nowrap">
          📸 AI Part Finder
        </Link>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Categories */}
        <aside className="hidden lg:block w-56 shrink-0">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sticky top-24">
            <h3 className="font-semibold text-slate-200 mb-4 text-sm uppercase tracking-wide">Categories</h3>
            <button
              onClick={() => setSelectedCat('')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${!selectedCat ? 'bg-orange-500 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              All Parts
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.slug)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${selectedCat === cat.slug ? 'bg-orange-500 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="text-slate-400 text-sm mb-4">{sorted.length} products found</div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
                  <div className="skeleton h-44 w-full" />
                  <div className="p-4 space-y-2">
                    <div className="skeleton h-4 rounded w-3/4" />
                    <div className="skeleton h-3 rounded w-1/2" />
                    <div className="skeleton h-6 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-slate-400">No products found. Try a different search or category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sorted.map(item => <ProductCard key={item.products.id} item={item} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductCard({ item }: { item: Product }) {
  const { products: p, categories: cat } = item
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0
  const [adding, setAdding] = useState(false)

  const addToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    setAdding(true)
    try {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-id': 'guest-session' },
        body: JSON.stringify({ productId: p.id, quantity: 1 }),
      })
    } finally {
      setTimeout(() => setAdding(false), 800)
    }
  }

  return (
    <Link to="/products/$productId" params={{ productId: String(p.id) }} className="block">
      <div className="bg-slate-900 border border-slate-800 hover:border-orange-500/50 rounded-xl overflow-hidden group transition-all hover:-translate-y-1">
        <div className="relative h-44 bg-slate-800 flex items-center justify-center overflow-hidden">
          <img src={p.image || '/placeholder.png'} alt={p.name} className="h-full w-full object-cover" />
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
          )}
          {p.stock < 10 && p.stock > 0 && (
            <span className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Only {p.stock} left</span>
          )}
          {p.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold">Out of Stock</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <div className="text-xs text-orange-400 font-medium mb-1">{cat?.name} • {p.brand}</div>
          <h3 className="font-semibold text-slate-200 group-hover:text-orange-400 transition-colors text-sm mb-1 line-clamp-2">{p.name}</h3>
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex text-yellow-400 text-xs">{'★'.repeat(Math.round(p.rating || 0))}{'☆'.repeat(5 - Math.round(p.rating || 0))}</div>
            <span className="text-slate-500 text-xs">({p.reviewCount})</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-white">₹{p.price.toLocaleString('en-IN')}</span>
              {p.originalPrice && <span className="text-slate-500 text-xs line-through ml-1.5">₹{p.originalPrice.toLocaleString('en-IN')}</span>}
            </div>
            <button
              onClick={addToCart}
              disabled={adding || p.stock === 0}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors"
            >
              {adding ? '✓' : '+ Cart'}
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}
