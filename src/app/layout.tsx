import type { Metadata } from 'next'
import { Crimson_Text, EB_Garamond } from 'next/font/google'
import './globals.css'
import QueryProvider from './QueryProvider'

const crimson = Crimson_Text({
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const garamond = EB_Garamond({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Wishing Well',
  description: 'Cast your wish to the waters.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${crimson.variable} ${garamond.variable} h-full`}>
      <body className="min-h-full bg-well-bg text-stone-300 antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
