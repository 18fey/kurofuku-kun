"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

type Variant = {
  style: string
  text: string
}

export default function MessagePage() {
  const params = useParams()
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [customer, setCustomer] = useState<any>(null)
  const [task, setTask] = useState<any>(null)
  const [variants, setVariants] = useState<Variant[]>([])

  useEffect(() => {
    async function fetchData() {
      const id = params.id as string

      const { data: taskData } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", id)
        .maybeSingle()

      if (taskData) {
        setTask(taskData)

        const { data: customerData } = await supabase
          .from("customers")
          .select("*")
          .eq("id", taskData.customer_id)
          .single()

        setCustomer(customerData)
        return
      }

      const { data: customerData } = await supabase
        .from("customers")
        .select("*")
        .eq("id", id)
        .single()

      setCustomer(customerData)
    }

    fetchData()
  }, [params.id])

  async function generateMessage() {
    if (!customer) return

    setLoading(true)

    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messageType: task?.task_type || "thank_you",
        customerId: customer.id,
        visitId: task?.visit_id,
      }),
    })

    const data = await response.json()
    setVariants(data.variants || [])
    setLoading(false)
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text)
    alert("コピーしました")
  }

  async function markAsSent(text: string) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || !customer) return

    await supabase.from("messages").insert({
      user_id: user.id,
      customer_id: customer.id,
      task_id: task?.id || null,
      visit_id: task?.visit_id || null,
      message_type: task?.task_type || "thank_you",
      generated_text: text,
      sent_text: text,
      copied_at: new Date().toISOString(),
      sent_at: new Date().toISOString(),
      marked_sent_at: new Date().toISOString(),
    })

    if (task?.id) {
      await supabase
        .from("tasks")
        .update({
          status: "done",
          completed_at: new Date().toISOString(),
        })
        .eq("id", task.id)
    }

    alert("送信済みにしました")
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-3 py-1 text-xs text-[#c9a84c]">
          ✦ AI Message
        </div>

        <h1 className="mt-4 text-[34px] font-bold leading-tight tracking-tight">
          AI文面生成
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#f5f0e8]/50">
          営業っぽくならず、“気にかけてるよ” が自然に伝わる文面を作ります。
        </p>
      </header>

      {customer && (
        <section className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-5">
          <p className="text-xs text-[#f5f0e8]/40">対象顧客</p>

          <h2 className="mt-2 text-2xl font-bold">
            {customer.nickname || customer.name}
          </h2>

          <p className="mt-2 text-sm text-[#f5f0e8]/50">
            {customer.occupation || "職業未設定"}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <MiniCard label="距離感" value={customer.preferred_distance || "普通"} />
            <MiniCard label="温度感" value={`${customer.warmth_level ?? "-"}/5`} />
          </div>

          <div className="mt-4 rounded-2xl bg-white/[0.04] p-4">
            <p className="text-xs font-bold text-[#c9a84c]">好きな話題</p>
            <p className="mt-2 text-sm leading-6 text-[#f5f0e8]/65">
              {customer.favorite_topics || "未設定"}
            </p>
          </div>

          {customer.ng_topics && (
            <div className="mt-3 rounded-2xl border border-red-400/20 bg-red-400/5 p-4">
              <p className="text-xs font-bold text-red-300">NG話題</p>
              <p className="mt-2 text-sm leading-6 text-[#f5f0e8]/65">
                {customer.ng_topics}
              </p>
            </div>
          )}
        </section>
      )}

      <button
        onClick={generateMessage}
        disabled={loading || !customer}
        className="w-full rounded-full bg-[#c9a84c] py-4 font-bold text-[#050507] disabled:opacity-50"
      >
        {loading ? "黒服くんが考え中..." : "AI文面を生成する"}
      </button>

      <div className="space-y-5">
        {variants.map((variant, index) => (
          <div
            key={`${variant.style}-${index}`}
            className="rounded-[28px] border border-[#c9a84c]/20 bg-[#171409] p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold text-[#c9a84c]">
                {styleLabel(variant.style)}
              </p>

              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-[#f5f0e8]/50">
                案 {index + 1}
              </span>
            </div>

            <textarea
              value={variant.text}
              onChange={(e) => {
                const updated = [...variants]
                updated[index] = {
                  ...updated[index],
                  text: e.target.value,
                }
                setVariants(updated)
              }}
              className="min-h-[230px] w-full rounded-[22px] border border-white/10 bg-[#050507] p-4 text-sm leading-7 text-[#f5f0e8] outline-none focus:border-[#c9a84c]/60"
            />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => copyText(variant.text)}
                className="rounded-full bg-[#c9a84c] py-3 text-sm font-bold text-[#050507]"
              >
                コピー
              </button>

              <button
                onClick={() => markAsSent(variant.text)}
                className="rounded-full border border-[#c9a84c]/50 py-3 text-sm font-bold text-[#c9a84c]"
              >
                送信済み
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MiniCard({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl bg-white/[0.04] p-3">
      <p className="text-xs text-[#f5f0e8]/35">{label}</p>
      <p className="mt-2 text-sm font-bold">{value}</p>
    </div>
  )
}

function styleLabel(style: string) {
  if (style === "short") return "短め"
  if (style === "formal") return "丁寧め"
  if (style === "friendly") return "親しげ"
  return style
}