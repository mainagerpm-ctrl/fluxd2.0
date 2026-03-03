export const metadata = {
  title: 'AI Chatbot Admin',
  description: 'Manage your AI chatbot widget',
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
