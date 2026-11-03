import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Store Orders | East Gate Revival Hub',
  robots: { index: false, follow: false },
}

export default function FulfillmentLayout({ children }: { children: React.ReactNode }) {
  return children
}
