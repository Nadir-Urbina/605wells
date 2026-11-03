import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { client, urlFor } from '@/lib/sanity'
import { storeQueries, isSoldOut, formatPrice, type StoreProduct } from '@/lib/store'

export const metadata: Metadata = {
  title: 'Store | East Gate Revival Hub',
  description: 'Shirts and merch from East Gate Revival Hub.',
}

export const revalidate = 30

export default async function StorePage() {
  const products: StoreProduct[] = await client.fetch(storeQueries.allProducts)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Store</h1>
      <p className="text-gray-600 mt-2 mb-8">Every purchase helps support the ministry of East Gate Revival Hub.</p>

      {products.length === 0 ? (
        <p className="text-gray-500 text-lg py-12 text-center">Nothing in the store right now. Check back soon!</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {products.map((product) => {
            const soldOut = isSoldOut(product)
            const image = product.images?.[0]
            return (
              <Link
                key={product._id}
                href={`/store/${product.slug.current}`}
                className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="relative aspect-square bg-gray-100">
                  {image && (
                    <Image
                      src={urlFor(image).width(800).height(800).url()}
                      alt={image.alt || product.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      className={`object-cover group-hover:scale-105 transition-transform duration-300 ${soldOut ? 'opacity-50' : ''}`}
                    />
                  )}
                  {soldOut ? (
                    <span className="absolute top-3 left-3 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">Sold out</span>
                  ) : product.compareAtPrice ? (
                    <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">Sale</span>
                  ) : null}
                </div>
                <div className="p-3 sm:p-4">
                  <h2 className="font-semibold text-gray-900 text-sm sm:text-base">{product.title}</h2>
                  <p className="mt-1 text-sm sm:text-base">
                    <span className="font-bold text-purple-700">{formatPrice(product.price)}</span>
                    {product.compareAtPrice && (
                      <span className="ml-2 text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
                    )}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
