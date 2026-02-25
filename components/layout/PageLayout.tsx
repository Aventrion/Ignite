'use client'

import { ReactNode } from 'react'
import Navbar from '@/components/layout/Navbar'

interface PageLayoutProps {
  children: ReactNode
  className?: string
}

export default function PageLayout({ children, className = '' }: PageLayoutProps) {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 pb-24 md:pb-6 md:pt-16 ${className}`}>
      <main className="min-h-screen">
        {children}
      </main>
      <Navbar />
    </div>
  )
}

