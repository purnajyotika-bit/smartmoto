import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/cart')({
  component: CartPage,
})

type CartItem = {
  cart_items: { id: number; productId: number; quantity: number }
  products: { id: number; name: string; brand: string; price: number; image: string | null; stock: number } | null
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCart = () => {
    fetch('/api/cart', { headers: { 'x-session-id': 'guest-session' } })
      .then(r => r.json()).then(data => { setItems(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchCart() }, [])

  const removeItem = async (itemId: number) => {
    await fetch('/api/cart', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-session-id': 'guest-session' },
      body: JSON.stringify({ itemId }),
    })
    fetchCart()
  }

  const total = items.reduce((sum, item) => sum + (item.products?.price || 0) * item.cart_items.quantity, 0)
  const validItems = items.filter(i => i.products)

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="skeleton h-8 w-1/3 rounded mb-6" />
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl mb-3" />)}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-white mb-2">Shopping Cart</h1>
      <p className="text-slate-400 mb-8">{validItems.length} item{validItems.length !== 1 ? 's' : ''}</p>

      {validItems.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-semibold text-slate-300 mb-2">Your cart is empty</h2>
          <p className="text-slate-500 mb-6">Add parts from our catalog or let AI find what you need</p>
          <div className="flex gap-3 justify-center">
            <a href="/products" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors">
              Browse Parts
            </a>
            <a href="/ai-mechanic" className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-6 py-3 rounded-xl font-semibold transition-colors">
              AI Mechanic
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {validItems.map(item => {
              const p = item.products!
              return (
                <div key={item.cart_items.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                  <img src={p.image || '/placeholder.png'} alt={p.name} className="w-20 h-20 object-cover rounded-lg bg-slate-800" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-200 line-clamp-1">{p.name}</div>
                    <div className="text-sm text-slate-500">{p.brand}</div>
                    <div className="text-lg font-bold text-white mt-1">₹{p.price.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-800 px-3 py-1 rounded-lg text-slate-200 text-sm">Qty: {item.cart_items.quantity}</span>
                    <button onClick={() => removeItem(item.cart_items.id)} className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 h-fit">
            <h2 className="font-bold text-white mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm text-slate-400">
                <span>Subtotal ({validItems.length} items)</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>Delivery</span>
                <span className="text-green-400">Free</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>GST (18%)</span>
                <span>₹{Math.round(total * 0.18).toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t border-slate-800 pt-3 flex justify-between font-bold text-white">
                <span>Total</span>
                <span className="text-orange-400">₹{Math.round(total * 1.18).toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-bold transition-colors mb-3">
              Proceed to Checkout
            </button>
            <div className="text-center text-xs text-slate-500">🔒 Secure payment • Pan India delivery</div>
          </div>
        </div>
      )}
    </div>
  )
}
