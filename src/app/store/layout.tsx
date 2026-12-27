import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { CartProvider } from '@/components/store/CartProvider'
import StoreBar from '@/components/store/StoreBar'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        {/* Clears the fixed site header */}
        <div className="pt-16 sm:pt-20">
          <StoreBar />
          {children}
        </div>
        <Footer />
      </div>
    </CartProvider>
  )
}
