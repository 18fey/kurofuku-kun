import Link from "next/link"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#05060a] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#05060a]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="font-bold text-lg">黒服くん</h1>

          <Link
            href="/settings"
            className="rounded-full border border-white/10 px-3 py-2 text-sm text-white/70"
          >
            👤
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6 pb-28">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-[#0b0d12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-around py-3">
          <Link href="/" className="text-sm">
            🏠
            <div>ホーム</div>
          </Link>

          <Link href="/customers" className="text-sm">
            👥
            <div>顧客</div>
          </Link>

          <Link href="/visits/new" className="text-sm">
            ➕
            <div>来店</div>
          </Link>

          <Link href="/messages" className="text-sm">
            💬
            <div>AI</div>
          </Link>

          <Link href="/settings" className="text-sm">
            ⚙️
            <div>設定</div>
          </Link>
        </div>
      </nav>
    </div>
  )
}