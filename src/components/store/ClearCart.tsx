'use client'

import { useEffect } from 'react'
import { useCart } from './CartProvider'

/** Empties the cart once an order has been paid. */
export default function ClearCart() {
  const { clear } = useCart()
  useEffect(() => {
    clear()
  }, [clear])
  return null
}
