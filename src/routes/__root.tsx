import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { Navbar } from '@/components/Navbar'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'AutoParts Pro — AI-Powered Automotive Marketplace' },
      { name: 'description', content: 'India\'s smartest automotive parts marketplace powered by AI. Find parts, check compatibility, diagnose problems, and predict maintenance.' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <Navbar />
        <main>{children}</main>
        <footer className="bg-slate-900 border-t border-slate-800 py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center gap-2 font-bold text-lg mb-4">
                  <span className="text-2xl">🔧</span>
                  <span className="gradient-text">AutoParts Pro</span>
                </div>
                <p className="text-slate-400 text-sm">India's AI-powered automotive parts marketplace. Find the right part, every time.</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200 mb-3">AI Tools</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li><a href="/ai-mechanic" className="hover:text-orange-400">AI Mechanic Chat</a></li>
                  <li><a href="/part-finder" className="hover:text-orange-400">AI Part Finder</a></li>
                  <li><a href="/vin-check" className="hover:text-orange-400">VIN Compatibility</a></li>
                  <li><a href="/maintenance" className="hover:text-orange-400">Predictive Maintenance</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200 mb-3">Categories</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li><a href="/products" className="hover:text-orange-400">Engine Parts</a></li>
                  <li><a href="/products" className="hover:text-orange-400">Brakes & Clutch</a></li>
                  <li><a href="/products" className="hover:text-orange-400">EV Components</a></li>
                  <li><a href="/products" className="hover:text-orange-400">Tyres & Wheels</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-200 mb-3">Support</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li><span className="hover:text-orange-400">📞 1800-AUTO-PRO</span></li>
                  <li><span className="hover:text-orange-400">✉️ support@autopartspro.in</span></li>
                  <li><span>🕐 24/7 AI Support</span></li>
                  <li><span>🚚 Pan India Delivery</span></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slate-800 mt-8 pt-6 text-center text-slate-500 text-sm">
              <p>© 2024 AutoParts Pro. Powered by AI • Built on Netlify</p>
            </div>
          </div>
        </footer>
        <Scripts />
      </body>
    </html>
  )
}
