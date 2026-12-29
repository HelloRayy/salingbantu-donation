/// <reference types="vite/client" />
import type { JSX } from 'solid-js'
import { HydrationScript } from 'solid-js/web'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/solid-router'
import appCss from '../styles/app.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'SalingBantu — Platform Donasi Kampanye & Transparansi' },
      {
        name: 'description',
        content:
          'Platform penggalangan donasi uang berbasis kampanye dengan CMS fleksibel dan transparansi penyaluran dana.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument(props: { children: JSX.Element }) {
  return (
    <html lang="id">
      <head>
        <HydrationScript />
        <HeadContent />
      </head>
      <body class="antialiased">
        {props.children}
        <Scripts />
      </body>
    </html>
  )
}
