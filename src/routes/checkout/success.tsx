import { Link, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/checkout/success')({
  component: CheckoutSuccess,
})

function CheckoutSuccess() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-5">
      <div className="bg-slate-900 border border-green-500/30 rounded-2xl p-12 text-center max-w-lg">
        <div className="text-7xl mb-6">✅</div>
        <h1 className="text-3xl font-bold text-white mb-4">Order Confirmed!</h1>
        <p className="text-slate-400 mb-8">
          Thank you for your purchase on AutoParts Pro. Your genuine auto parts will be delivered within 3–5 business days.
        </p>
        <div className="bg-slate-800 rounded-xl p-4 mb-6 text-left space-y-2 text-sm">
          <div className="flex justify-between text-slate-300"><span>Order Status</span><span className="text-green-400 font-semibold">Confirmed</span></div>
          <div className="flex justify-between text-slate-300"><span>Estimated Delivery</span><span className="text-slate-200">3–5 Business Days</span></div>
          <div className="flex justify-between text-slate-300"><span>Shipping</span><span className="text-green-400">Free Pan India</span></div>
        </div>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors">
            Continue Shopping
          </Link>
          <Link to="/maintenance" className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-6 py-3 rounded-xl font-semibold transition-colors">
            Check Maintenance
          </Link>
        </div>
      </div>
    </div>
  )
}
