'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from './CartProvider'
import { formatPrice, MAX_QUANTITY_PER_ITEM, type StoreProduct } from '@/lib/store'

interface ProductImage {
  key: string
  url: string
  thumbUrl: string
  alt: string
}

export default function ProductView({ product, images }: { product: StoreProduct; images: ProductImage[] }) {
  const { add } = useCart()
  const inStock = product.variants.filter((variant) => variant.stock > 0)
  const [imageIndex, setImageIndex] = useState(0)
  // One-size products need no picker, so preselect the only option
  const [variantKey, setVariantKey] = useState(inStock.length === 1 && product.variants.length === 1 ? inStock[0]._key : '')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const variant = product.variants.find((v) => v._key === variantKey)
  const maxQuantity = Math.min(variant?.stock ?? 1, MAX_QUANTITY_PER_ITEM)
  const image = images[imageIndex]

  const handleAdd = () => {
    if (!variant) return
    add({
      productId: product._id,
      variantKey: variant._key,
      quantity,
      title: product.title,
      variantLabel: variant.label,
      price: product.price,
      imageUrl: images[0]?.thumbUrl,
      slug: product.slug.current,
    })
    setAdded(true)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mt-6">
      <div>
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {image && <Image src={image.url} alt={image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" priority />}
        </div>
        {images.length > 1 && (
          <div className="flex gap-3 mt-3 overflow-x-auto">
            {images.map((thumb, index) => (
              <button
                key={thumb.key}
                onClick={() => setImageIndex(index)}
                className={`relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded-md overflow-hidden border-2 ${
                  index === imageIndex ? 'border-purple-600' : 'border-transparent'
                }`}
                aria-label={`Show photo ${index + 1}`}
              >
                <Image src={thumb.thumbUrl} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.title}</h1>
        <p className="mt-2 text-2xl">
          <span className="font-bold text-purple-700">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="ml-3 text-lg text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </p>
        {product.description && <p className="mt-4 text-gray-700 whitespace-pre-line">{product.description}</p>}

        {inStock.length === 0 ? (
          <p className="mt-8 inline-block bg-gray-900 text-white font-semibold px-4 py-2 rounded">Sold out</p>
        ) : (
          <div className="mt-8 space-y-6">
            {!(product.variants.length === 1 && inStock.length === 1) && (
              <div>
                <span className="block text-sm font-semibold text-gray-900 mb-2">
                  {variant ? `Size: ${variant.label}` : 'Choose a size'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((option) => {
                    const soldOut = option.stock <= 0
                    return (
                      <button
                        key={option._key}
                        disabled={soldOut}
                        onClick={() => {
                          setVariantKey(option._key)
                          setQuantity(1)
                          setAdded(false)
                        }}
                        className={`min-w-[3rem] px-4 py-2 rounded-md border text-sm font-semibold transition-colors ${
                          option._key === variantKey
                            ? 'border-purple-600 bg-purple-600 text-white'
                            : soldOut
                              ? 'border-gray-200 text-gray-300 line-through cursor-not-allowed'
                              : 'border-gray-300 text-gray-800 hover:border-purple-600'
                        }`}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
                {variant && variant.stock <= 5 && (
                  <p className="text-sm text-orange-700 mt-2">Only {variant.stock} left</p>
                )}
              </div>
            )}

            <div className="flex items-center gap-4">
              <label htmlFor="quantity" className="text-sm font-semibold text-gray-900">
                Quantity
              </label>
              <select
                id="quantity"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                disabled={!variant}
                className="border border-gray-300 rounded-md px-3 py-2 disabled:bg-gray-100"
              >
                {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleAdd}
              disabled={!variant}
              className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3 px-10 rounded-lg transition-colors"
            >
              {variant ? 'Add to Cart' : 'Choose a size'}
            </button>

            {added && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4 text-sm text-green-800">
                Added to your cart.{' '}
                <Link href="/store/cart" className="font-semibold underline">
                  View cart & check out
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
