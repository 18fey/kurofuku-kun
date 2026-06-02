"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()

  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setLoading(true)
    setError("")

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    const user = data.user

    if (user) {
      await supabase.from("profiles").insert({
        user_id: user.id,
        display_name: displayName,
      })
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-[#0a0a1a] text-[#f5f0e8] flex items-center justify-center px-6">
      <div className="w-full max-w-[430px] rounded-3xl bg-[#12122a] p-6 border border-[#c9a84c]/30">
        <h1 className="text-3xl font-bold text-[#c9a84c]">新規登録</h1>

        <form onSubmit={handleSignup} className="mt-8 space-y-4">
          <input
            type="text"
            placeholder="源氏名"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-xl bg-[#0a0a1a] border border-white/10 px-4 py-3 outline-none"
            required
          />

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

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#c9a84c] text-[#0a0a1a] py-3 font-bold disabled:opacity-50"
          >
            {loading ? "登録中..." : "アカウント作成"}
          </button>
        </form>

        <p className="mt-6 text-sm text-[#f5f0e8]/70">
          すでにアカウントがある方は{" "}
          <Link href="/login" className="text-[#c9a84c] underline">
            ログイン
          </Link>
        </p>
      </div>
    </main>
  )
}