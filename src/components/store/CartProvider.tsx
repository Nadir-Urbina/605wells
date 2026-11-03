'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { MAX_QUANTITY_PER_ITEM } from '@/lib/store'

// Display details are a snapshot for the cart page; checkout re-reads prices
// and stock from Sanity.
export interface CartLine {
  productId: string
  variantKey: string
  quantity: number
  title: string
  variantLabel: string
  price: number
  imageUrl?: string
  slug: string
}

interface CartContextValue {
  lines: CartLine[]
  count: number
  add: (line: CartLine) => void
  setQuantity: (productId: string, variantKey: string, quantity: number) => void
  remove: (productId: string, variantKey: string) => void
  clear: () => void
}

const STORAGE_KEY = 'eastgate-cart'
const CartContext = createContext<CartContextValue | null>(null)

const sameLine = (line: CartLine, productId: string, variantKey: string) =>
  line.productId === productId && line.variantKey === variantKey

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setLines(JSON.parse(saved))
    } catch {
      // Private browsing or blocked storage: start with an empty cart
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // Cart still works for this visit
    }
  }, [lines, loaded])

  const add = useCallback((newLine: CartLine) => {
    setLines((current) => {
      const existing = current.find((line) => sameLine(line, newLine.productId, newLine.variantKey))
      if (!existing) return [...current, newLine]
      return current.map((line) =>
        line === existing
          ? { ...newLine, quantity: Math.min(line.quantity + newLine.quantity, MAX_QUANTITY_PER_ITEM) }
          : line
      )
    })
  }, [])

  const setQuantity = useCallback((productId: string, variantKey: string, quantity: number) => {
    setLines((current) =>
      current.map((line) =>
        sameLine(line, productId, variantKey)
          ? { ...line, quantity: Math.max(1, Math.min(quantity, MAX_QUANTITY_PER_ITEM)) }
          : line
      )
    )
  }, [])

  const remove = useCallback((productId: string, variantKey: string) => {
    setLines((current) => current.filter((line) => !sameLine(line, productId, variantKey)))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const count = lines.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <CartContext.Provider value={{ lines, count, add, setQuantity, remove, clear }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
