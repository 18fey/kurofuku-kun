"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function EditCustomerPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = useMemo(() => createClient(), [])

  const customerId = params.id as string

  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [name, setName] = useState("")
  const [nickname, setNickname] = useState("")
  const [occupation, setOccupation] = useState("")
  const [birthday, setBirthday] = useState("")
  const [favoriteDrinks, setFavoriteDrinks] = useState("")
  const [favoriteTopics, setFavoriteTopics] = useState("")
  const [ngTopics, setNgTopics] = useState("")
  const [notes, setNotes] = useState("")
  const [vipLevel, setVipLevel] = useState(3)

  useEffect(() => {
    async function fetchCustomer() {
      if (!customerId) return

      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("id", customerId)
        .single()

      if (error || !data) {
        console.error(error)
        return
      }

      setName(data.name || "")
      setNickname(data.nickname || "")
      setOccupation(data.occupation || "")
      setBirthday(data.birthday || "")
      setFavoriteDrinks(data.favorite_drinks || "")
      setFavoriteTopics(data.favorite_topics || "")
      setNgTopics(data.ng_topics || "")
      setNotes(data.notes || "")
      setVipLevel(data.vip_level || 3)
    }

    fetchCustomer()
  }, [customerId, supabase])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from("customers")
      .update({
        name,
        nickname,
        occupation,
        birthday,
        favorite_drinks: favoriteDrinks,
        favorite_topics: favoriteTopics,
        ng_topics: ngTopics,
        notes,
        vip_level: vipLevel,
      })
      .eq("id", customerId)

    if (error) {
      console.error(error)
      alert("保存に失敗しました")
      setLoading(false)
      return
    }

    router.push(`/customers/${customerId}`)
    router.refresh()
  }

  async function handleDelete() {
    const ok = confirm("この顧客を削除しますか？")
    if (!ok) return

    setDeleting(true)

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", customerId)

    if (error) {
      console.error(error)
      alert("削除に失敗しました")
      setDeleting(false)
      return
    }

    router.push("/customers")
    router.refresh()
  }

  return (
    <div className="pb-24">
      <h1 className="text-3xl font-bold text-[#c9a84c]">
        顧客編集
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          placeholder="名前"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <input
          placeholder="ニックネーム"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <input
          placeholder="職業"
          value={occupation}
          onChange={(e) => setOccupation(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <input
          placeholder="誕生日 MM-DD"
          value={birthday}
          onChange={(e) => setBirthday(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <input
          placeholder="好きなお酒"
          value={favoriteDrinks}
          onChange={(e) => setFavoriteDrinks(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <textarea
          placeholder="好きな話題"
          value={favoriteTopics}
          onChange={(e) => setFavoriteTopics(e.target.value)}
          className="min-h-[90px] w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <textarea
          placeholder="NG話題"
          value={ngTopics}
          onChange={(e) => setNgTopics(e.target.value)}
          className="min-h-[90px] w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <textarea
          placeholder="メモ"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-[120px] w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <div>
          <p className="mb-2 text-sm text-[#f5f0e8]/60">
            VIPレベル：{vipLevel}
          </p>

          <input
            type="range"
            min="1"
            max="5"
            value={vipLevel}
            onChange={(e) => setVipLevel(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <button
          type="submit"
          disabled={loading || deleting}
          className="w-full rounded-xl bg-[#c9a84c] py-3 font-bold text-[#0a0a1a] disabled:opacity-60"
        >
          {loading ? "保存中..." : "保存する"}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={loading || deleting}
          className="w-full rounded-xl border border-red-400/30 py-3 font-bold text-red-300 disabled:opacity-60"
        >
          {deleting ? "削除中..." : "顧客を削除する"}
        </button>
      </form>
    </div>
  )
}