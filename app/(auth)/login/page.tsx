"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-[#0a0a1a] text-[#f5f0e8] flex items-center justify-center px-6">
      <div className="w-full max-w-[430px] rounded-3xl bg-[#12122a] p-6 border border-[#c9a84c]/30">
        <h1 className="text-3xl font-bold text-[#c9a84c]">黒服くん</h1>
        <p className="mt-2 text-sm text-[#f5f0e8]/70">
          銀座ホステスのためのAI CRM
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <input
            type="email"
            placeholder="メールアドレス"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-[#0a0a1a] border border-white/10 px-4 py-3 outline-none"
            required
          />

          <input
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-[#0a0a1a] border border-white/10 px-4 py-3 outline-none"
            required
          />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#c9a84c] text-[#0a0a1a] py-3 font-bold disabled:opacity-50"
          >
            {loading ? "ログイン中..." : "ログイン"}
          </button>
        </form>

        <p className="mt-6 text-sm text-[#f5f0e8]/70">
          アカウントがない方は{" "}
          <Link href="/signup" className="text-[#c9a84c] underline">
            新規登録
          </Link>
        </p>
      </div>
    </main>
  )
}