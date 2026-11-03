import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { client, urlFor } from '@/lib/sanity'
import { storeQueries, type StoreProduct } from '@/lib/store'
import ProductView from '@/components/store/ProductView'

type Props = {
  params: Promise<{ slug: string }>
}

export const revalidate = 30

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product: StoreProduct | null = await client.fetch(storeQueries.productBySlug, { slug })
  return {
    title: product ? `${product.title} | Store | East Gate Revival Hub` : 'Product Not Found | East Gate Revival Hub',
    description: product?.description,
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product: StoreProduct | null = await client.fetch(storeQueries.productBySlug, { slug })
  if (!product) notFound()

  const images = (product.images ?? []).map((image) => ({
    key: image._key,
    url: urlFor(image).width(1000).height(1000).url(),
    thumbUrl: urlFor(image).width(160).height(160).url(),
    alt: image.alt || product.title,
  }))

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link href="/store" className="text-sm text-purple-700 hover:text-purple-900">
        ← Back to Store
      </Link>
      <ProductView product={product} images={images} />
    </div>
  )
}
