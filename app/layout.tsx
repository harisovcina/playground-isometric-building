import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Isometric Building",
  description: "Isometric building animation playground",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
