import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import Toast from '@/components/ui/Toast'
import { ErrorBoundary } from '@/components/ErrorBoundary'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Dating App - Find Your Match',
  description: 'Connect with people and find your perfect match',
  keywords: ['dating', 'match', 'social', 'connections'],
  authors: [{ name: 'Dating App' }],
  openGraph: {
    title: 'Dating App - Find Your Match',
    description: 'Connect with people and find your perfect match',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#ef4444',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ErrorBoundary>
          <Providers>
            {children}
            <Toast />
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  )
}


