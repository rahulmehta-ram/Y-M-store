import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import localFont from "next/font/local"
import "styles/globals.css"

const archivo = localFont({
  src: "./fonts/archivo-latin.woff2",
  weight: "400 700",
  variable: "--font-archivo",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: "Y&M Store — Clothing & Jewellery",
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" className={archivo.variable}>
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="bg-ym-bg text-ym-fg font-sans antialiased selection:bg-ym-navy selection:text-white">
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
