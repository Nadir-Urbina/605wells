import { Metadata } from 'next'
import { client } from '@/lib/sanity'
import { storeQueries, type StoreSettings } from '@/lib/store'
import CartView from '@/components/store/CartView'

export const metadata: Metadata = {
  title: 'Cart | Store | East Gate Revival Hub',
}

export const revalidate = 60

export default async function CartPage() {
  const settings: StoreSettings | null = await client.fetch(storeQueries.settings)
  return <CartView settings={settings} />
}
