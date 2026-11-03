'use client'

import Link from 'next/link'
import { useCart } from './CartProvider'

export default function StoreBar() {
  const { count } = useCart()

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <Link href="/store" className="font-bold text-gray-900 hover:text-purple-700">
          East Gate Store
        </Link>
        <Link
          href="/store/cart"
          className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-purple-700"
          aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Cart
          {count > 0 && (
            <span className="bg-purple-600 text-white text-xs font-bold rounded-full min-w-[1.5rem] h-6 px-1.5 flex items-center justify-center">
              {count}
            </span>
          )}
        </Link>
      </div>
    </div>
  )
}
