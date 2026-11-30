import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { asset } from '@/lib/asset'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'AVS Blooms · Flores de exportación',
  description: 'AVS Blooms · Flores y follajes de Chile para exportación.',
  alternates: { canonical: '/' },
  icons: { icon: [{ url: asset('assets/emblema.png'), type: 'image/png' }] },
  openGraph: {
    url: '/',
    type: 'website',
    locale: 'es_CL',
    title: 'AVS Blooms · Flores de exportación',
    description: 'Flores y follajes de Chile para el mercado internacional.',
    images: [
      {
        url: '/assets/portada.jpg',
        alt: 'Campo de flores de AVS Blooms en Chile',
      },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#122c22',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <link rel="stylesheet" href={asset('styles.css')} precedence="default" />
        {children}
      </body>
    </html>
  )
}
