"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function NewVisitPage() {
  const router = useRouter()
  const supabase = createClient()

  const [customers, setCustomers] = useState<any[]>([])
  const [customerId, setCustomerId] = useState("")
  const [visitDate, setVisitDate] = useState(
    new Date().toISOString().split("T")[0]
  )
  const [visitType, setVisitType] = useState("本指名")
  const [topicsDiscussed, setTopicsDiscussed] = useState("")
  const [customerMood, setCustomerMood] = useState("")
  const [memorableMoments, setMemorableMoments] = useState("")
  const [nextHook, setNextHook] = useState("")
  const [nextVisitLikelihood, setNextVisitLikelihood] = useState("mid")
  const [messageTone, setMessageTone] = useState("上品")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function fetchCustomers() {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error(error)
        return
      }

      setCustomers(data || [])
    }

    fetchCustomers()
  }, [])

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

    const { data: visit, error: visitError } = await supabase
      .from("visits")
      .insert({
        user_id: user.id,
        customer_id: customerId,
        visit_date: visitDate,
        visit_type: visitType,
        topics_discussed: topicsDiscussed,
        customer_mood: customerMood,
        memorable_moments: memorableMoments,
        next_hook: nextHook,
        next_visit_likelihood: nextVisitLikelihood,
        message_tone: messageTone,
      })
      .select()
      .single()

    if (visitError) {
      console.error(visitError)
      setLoading(false)
      return
    }

    await supabase
      .from("customers")
      .update({
        last_visit_date: visitDate,
      })
      .eq("id", customerId)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    await supabase.from("tasks").insert({
      user_id: user.id,
      customer_id: customerId,
      visit_id: visit?.id,
      task_type: "thank_you",
      due_date: tomorrow.toISOString().split("T")[0],
      status: "pending",
      notes: "来店翌日のお礼",
    })

    router.push("/customers")
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-3 py-1 text-xs text-[#c9a84c]">
          ＋ Visit Log
        </div>

        <h1 className="mt-4 text-[34px] font-bold leading-tight tracking-tight">
          来店ログ
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#f5f0e8]/50">
          話した内容・印象・次のフックを残すと、翌日の御礼文が自然になります。
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormBlock label="顧客">
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="input"
            required
          >
            <option value="">顧客を選択</option>
            {customers.map((customer: any) => (
              <option key={customer.id} value={customer.id}>
                {customer.nickname || customer.name}
              </option>
            ))}
          </select>
        </FormBlock>

        <div className="grid grid-cols-2 gap-3">
          <FormBlock label="来店日">
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="input"
            />
          </FormBlock>

          <FormBlock label="来店種別">
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              className="input"
            >
              <option>同伴</option>
              <option>係（幹）</option>
              <option>係（枝）</option>
              <option>売り上げ移行</option>
        
            </select>
          </FormBlock>
        </div>

        <FormBlock label="話した内容">
          <textarea
            placeholder="例：仕事の近況、最近行ったゴルフ、次の会食の話など"
            value={topicsDiscussed}
            onChange={(e) => setTopicsDiscussed(e.target.value)}
            className="textarea min-h-[130px]"
          />
        </FormBlock>

        <FormBlock label="相手の様子">
          <textarea
            placeholder="例：少し疲れていた、機嫌が良かった、忙しそうだった"
            value={customerMood}
            onChange={(e) => setCustomerMood(e.target.value)}
            className="textarea"
          />
        </FormBlock>

        <FormBlock label="印象に残ったこと">
          <textarea
            placeholder="例：〇〇の話で笑っていた、帰り際にまた来ると言っていた"
            value={memorableMoments}
            onChange={(e) => setMemorableMoments(e.target.value)}
            className="textarea"
          />
        </FormBlock>

        <FormBlock label="次に繋げたい内容">
          <textarea
            placeholder="例：次回は〇〇のお店の話をする、誕生日前に連絡する"
            value={nextHook}
            onChange={(e) => setNextHook(e.target.value)}
            className="textarea"
          />
        </FormBlock>

        <div className="grid grid-cols-2 gap-3">
          <FormBlock label="次回来店可能性">
            <select
              value={nextVisitLikelihood}
              onChange={(e) => setNextVisitLikelihood(e.target.value)}
              className="input"
            >
              <option value="high">高</option>
              <option value="mid">中</option>
              <option value="low">低</option>
            </select>
          </FormBlock>

          <FormBlock label="送るトーン">
            <select
              value={messageTone}
              onChange={(e) => setMessageTone(e.target.value)}
              className="input"
            >
              <option>上品</option>
              <option>可愛い</option>
              <option>色気あり</option>
              <option>距離感近め</option>
              <option>控えめ</option>
              <option>営業感なし</option>
            </select>
          </FormBlock>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full rounded-full bg-[#c9a84c] py-4 font-bold text-[#050507] disabled:opacity-50"
        >
          {loading ? "保存中..." : "保存して御礼タスクを作る"}
        </button>
      </form>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #0d0d13;
          padding: 12px 14px;
          color: #f5f0e8;
          outline: none;
          font-size: 14px;
        }

        .textarea {
          width: 100%;
          border-radius: 22px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: #0d0d13;
          padding: 14px;
          color: #f5f0e8;
          outline: none;
          font-size: 14px;
          line-height: 1.7;
        }

        .input:focus,
        .textarea:focus {
          border-color: rgba(201, 168, 76, 0.7);
        }
      `}</style>
    </div>
  )
}

function FormBlock({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
      <p className="mb-3 text-sm font-bold text-[#c9a84c]">{label}</p>
      {children}
    </label>
  )
}