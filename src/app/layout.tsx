import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'URL Shortener - Fast & Secure Link Management',
  description: 'Professional URL shortener with custom domains, analytics, and advanced features',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
