"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function NewCustomerPage() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(false)

  const [name, setName] = useState("")
  const [nickname, setNickname] = useState("")
  const [ageRange, setAgeRange] = useState("")
  const [occupation, setOccupation] = useState("")
  const [birthday, setBirthday] = useState("")

  const [favoriteDrinks, setFavoriteDrinks] = useState("")
  const [favoriteTopics, setFavoriteTopics] = useState("")
  const [ngTopics, setNgTopics] = useState("")

  const [vipLevel, setVipLevel] = useState(3)
  const [warmthLevel, setWarmthLevel] = useState(3)
  const [preferredDistance, setPreferredDistance] = useState("normal")

  const [notes, setNotes] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setLoading(false)
      router.push("/login")
      return
    }

    const { error } = await supabase.from("customers").insert({
      user_id: user.id,
      name,
      nickname,
      age_range: ageRange,
      occupation,
      birthday,
      favorite_drinks: favoriteDrinks,
      favorite_topics: favoriteTopics,
      ng_topics: ngTopics,
      vip_level: vipLevel,
      warmth_level: warmthLevel,
      preferred_distance: preferredDistance,
      notes,
    })

    if (error) {
      console.error(error)
      setLoading(false)
      return
    }

    router.push("/customers")
    router.refresh()
  }

  return (
    <div className="pb-24">
      <h1 className="text-3xl font-bold text-[#c9a84c]">顧客登録</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          placeholder="名前"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
          required
        />

        <input
          placeholder="ニックネーム"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <input
          placeholder="年齢層"
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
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
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <textarea
          placeholder="NG話題"
          value={ngTopics}
          onChange={(e) => setNgTopics(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <div>
          <p className="mb-2 text-sm text-[#f5f0e8]/60">VIP度</p>
          <input
            type="range"
            min="1"
            max="5"
            value={vipLevel}
            onChange={(e) => setVipLevel(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <p className="mb-2 text-sm text-[#f5f0e8]/60">温度感</p>
          <input
            type="range"
            min="1"
            max="5"
            value={warmthLevel}
            onChange={(e) => setWarmthLevel(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <select
          value={preferredDistance}
          onChange={(e) => setPreferredDistance(e.target.value)}
          className="w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        >
          <option value="close">近め</option>
          <option value="normal">普通</option>
          <option value="formal">丁寧</option>
        </select>

        <textarea
          placeholder="メモ"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-[120px] w-full rounded-xl bg-[#12122a] px-4 py-3 outline-none"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#c9a84c] py-3 font-bold text-[#0a0a1a] disabled:opacity-60"
        >
          {loading ? "保存中..." : "顧客を登録"}
        </button>
      </form>
    </div>
  )
}