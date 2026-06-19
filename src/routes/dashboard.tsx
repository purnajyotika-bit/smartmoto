import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

type Analytics = {
  stats: { totalProducts: number; totalOrders: number; totalReviews: number; totalCategories: number; estimatedRevenue: number; monthlyGrowth: string }
  salesForecast: Array<{ day: string; revenue: number; orders: number }>
  topProducts: Array<{ id: number; name: string; brand: string; price: number; rating: number; reviewCount: number }>
}

export default function DashboardPage() {
  const [data, setData] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(d => { setData(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="skeleton h-8 rounded w-1/3 mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
      </div>
    </div>
  )

  const maxRevenue = data?.salesForecast ? Math.max(...data.salesForecast.map(d => d.revenue)) : 1

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="ai-badge mb-2">AI Analytics</div>
          <h1 className="text-3xl font-bold text-white">Sales & Analytics Dashboard</h1>
          <p className="text-slate-400 mt-1">Real-time insights powered by AI forecasting</p>
        </div>
        <div className="text-slate-400 text-sm">
          Last updated: {new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
      </div>

      {/* Stat Cards */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[
            { label: 'Total Products', value: data.stats.totalProducts.toLocaleString(), icon: '📦', color: 'text-blue-400' },
            { label: 'Total Orders', value: data.stats.totalOrders.toLocaleString(), icon: '🛒', color: 'text-green-400' },
            { label: 'Reviews', value: data.stats.totalReviews.toLocaleString(), icon: '⭐', color: 'text-yellow-400' },
            { label: 'Categories', value: data.stats.totalCategories.toLocaleString(), icon: '📂', color: 'text-violet-400' },
            { label: 'Est. Revenue', value: `₹${(data.stats.estimatedRevenue / 100000).toFixed(1)}L`, icon: '💰', color: 'text-orange-400' },
            { label: 'Monthly Growth', value: `+${data.stats.monthlyGrowth}%`, icon: '📈', color: 'text-emerald-400' },
          ].map(s => (
            <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-slate-500 text-xs mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Sales Forecast Chart */}
        {data?.salesForecast && (
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="font-bold text-white mb-4">📈 7-Day Sales Forecast</h3>
            <div className="flex items-end gap-2 h-40">
              {data.salesForecast.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-xs text-orange-400 font-semibold">₹{Math.round(d.revenue / 1000)}k</div>
                  <div
                    className="w-full bg-gradient-to-t from-orange-600 to-orange-400 rounded-t-lg transition-all"
                    style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: '8px' }}
                  />
                  <div className="text-xs text-slate-500">{d.day}</div>
                  <div className="text-xs text-slate-600">{d.orders} orders</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Insights */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="font-bold text-white mb-4">🤖 AI Insights</h3>
          <div className="space-y-3">
            {[
              { icon: '📈', insight: 'Sales expected to peak on weekends. Consider promotional offers for Friday–Sunday.', type: 'opportunity' },
              { icon: '⚠️', insight: 'Brake pads stock running low. Reorder recommended within 7 days.', type: 'alert' },
              { icon: '🎯', insight: 'EV component demand up 34% this month. Consider expanding inventory.', type: 'trend' },
              { icon: '💡', insight: 'Customers buying air filters also buy oil filters 78% of the time.', type: 'insight' },
            ].map((item, i) => (
              <div key={i} className={`p-3 rounded-lg text-xs leading-relaxed ${item.type === 'alert' ? 'bg-red-500/10 border border-red-500/20 text-red-300' : item.type === 'opportunity' ? 'bg-green-500/10 border border-green-500/20 text-green-300' : item.type === 'trend' ? 'bg-blue-500/10 border border-blue-500/20 text-blue-300' : 'bg-violet-500/10 border border-violet-500/20 text-violet-300'}`}>
                <span className="mr-1">{item.icon}</span>{item.insight}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Products */}
        {data?.topProducts && data.topProducts.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="font-bold text-white mb-4">🏆 Top Rated Products</h3>
            <div className="space-y-3">
              {data.topProducts.slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-slate-800 rounded-full flex items-center justify-center text-sm font-bold text-slate-400">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.brand} • ₹{p.price.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-yellow-400 font-semibold">★ {p.rating?.toFixed(1)}</div>
                    <div className="text-xs text-slate-500">({p.reviewCount})</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Performance */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="font-bold text-white mb-4">📊 Category Performance</h3>
          <div className="space-y-3">
            {[
              { name: 'Engine Parts', sales: 82, growth: '+12%' },
              { name: 'Brakes & Clutch', sales: 74, growth: '+8%' },
              { name: 'Electrical', sales: 68, growth: '+22%' },
              { name: 'EV Components', sales: 55, growth: '+34%' },
              { name: 'Tyres & Wheels', sales: 49, growth: '+5%' },
            ].map(cat => (
              <div key={cat.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">{cat.name}</span>
                  <div className="flex gap-2">
                    <span className="text-green-400 font-semibold">{cat.growth}</span>
                    <span className="text-slate-500">{cat.sales}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full" style={{ width: `${cat.sales}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Feature Usage */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-4">🤖 AI Tools Usage This Month</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { tool: 'AI Mechanic Chat', uses: 1847, icon: '💬', color: 'text-blue-400' },
            { tool: 'Part Finder', uses: 934, icon: '📸', color: 'text-violet-400' },
            { tool: 'VIN Checker', uses: 612, icon: '🔍', color: 'text-green-400' },
            { tool: 'Maintenance AI', uses: 423, icon: '📊', color: 'text-orange-400' },
          ].map(t => (
            <div key={t.tool} className="bg-slate-800 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">{t.icon}</div>
              <div className={`text-2xl font-bold ${t.color}`}>{t.uses.toLocaleString()}</div>
              <div className="text-xs text-slate-500 mt-1">{t.tool}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
