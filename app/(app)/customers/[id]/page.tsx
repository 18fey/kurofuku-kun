import Link from "next/link"
import { createClient } from "@/lib/supabase/server"

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const supabase = await createClient()

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .single()

  const { data: visits } = await supabase
    .from("visits")
    .select("*")
    .eq("customer_id", id)
    .order("visit_date", { ascending: false })

  if (!customer) {
    return (
      <div className="text-center text-[#f5f0e8]">
        顧客が見つかりません
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <Link href="/customers" className="text-sm text-[#f5f0e8]/45">
          ← 顧客リスト
        </Link>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-3 py-1 text-xs text-[#c9a84c]">
              ♙ Customer Profile
            </div>

            <h1 className="mt-4 text-[34px] font-bold leading-tight tracking-tight">
              {customer.nickname || customer.name}
            </h1>

            <p className="mt-2 text-sm text-[#f5f0e8]/50">
              {customer.occupation || "職業未設定"}
            </p>
          </div>

          <Link
            href={`/customers/${customer.id}/edit`}
            className="shrink-0 rounded-full bg-[#c9a84c] px-4 py-2 text-xs font-bold text-[#050507]"
          >
            編集
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <InfoCard label="VIP" value={`${customer.vip_level ?? "-"}/5`} />
        <InfoCard label="温度感" value={`${customer.warmth_level ?? "-"}/5`} />
        <InfoCard label="最終来店" value={customer.last_visit_date || "未記録"} />
        <InfoCard label="最終連絡" value={customer.last_contact_date || "未記録"} />
      </section>

      <section className="rounded-[28px] border border-[#c9a84c]/20 bg-[#171409] p-5">
        <p className="text-sm font-bold text-[#c9a84c]">✦ 黒服メモ</p>

        <p className="mt-3 text-sm leading-6 text-[#f5f0e8]/60">
          好きなお酒・話題・NGを見ながら、営業感を出さずに関係を維持するための顧客カルテです。
        </p>

        <div className="mt-5 flex gap-3">
          <Link
            href={`/messages/${customer.id}`}
            className="flex-1 rounded-full bg-[#c9a84c] py-3 text-center text-sm font-bold text-[#050507]"
          >
            AI文面
          </Link>

          <Link
            href={`/visits/new?customer_id=${customer.id}`}
            className="flex-1 rounded-full bg-[#f5f0e8]/10 py-3 text-center text-sm font-bold text-[#f5f0e8]"
          >
            来店入力
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <DetailBlock title="好きなお酒" value={customer.favorite_drinks} />
        <DetailBlock title="好きな話題" value={customer.favorite_topics} />
        <DetailBlock title="NG話題" value={customer.ng_topics} danger />
        <DetailBlock title="メモ" value={customer.notes} />
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-5">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold">来店履歴</h2>
            <p className="mt-1 text-xs text-[#f5f0e8]/40">
              会話・印象・次のフックを確認
            </p>
          </div>

          <span className="text-xs text-[#c9a84c]">
            {visits?.length ?? 0}件
          </span>
        </div>

        <div className="space-y-3">
          {visits?.map((visit: any) => (
            <div
              key={visit.id}
              className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#c9a84c]/15 px-3 py-1 text-[11px] font-bold text-[#c9a84c]">
                    {visit.visit_type || "来店"}
                  </span>

                  {visit.next_visit_likelihood && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-[#f5f0e8]/55">
                      次回 {visit.next_visit_likelihood}
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#f5f0e8]/40">
                  {visit.visit_date}
                </p>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#f5f0e8]/75">
                {visit.topics_discussed ||
                  visit.memorable_moments ||
                  visit.raw_items ||
                  "記録なし"}
              </p>

              {visit.next_hook && (
                <div className="mt-4 rounded-2xl bg-[#c9a84c]/10 p-3">
                  <p className="text-xs font-bold text-[#c9a84c]">
                    次に繋げたい内容
                  </p>
                  <p className="mt-1 text-sm text-[#f5f0e8]/70">
                    {visit.next_hook}
                  </p>
                </div>
              )}
            </div>
          ))}

          {!visits?.length && (
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5 text-sm text-[#f5f0e8]/50">
              来店履歴なし
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function InfoCard({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-[#0d0d13] p-4">
      <p className="text-xs text-[#f5f0e8]/40">{label}</p>
      <p className="mt-3 text-lg font-bold">{value}</p>
    </div>
  )
}

function DetailBlock({
  title,
  value,
  danger = false,
}: {
  title: string
  value?: string | null
  danger?: boolean
}) {
  return (
    <div
      className={`rounded-[24px] border p-4 ${
        danger
          ? "border-red-400/20 bg-red-400/5"
          : "border-white/10 bg-[#0d0d13]"
      }`}
    >
      <p
        className={`text-sm font-bold ${
          danger ? "text-red-300" : "text-[#c9a84c]"
        }`}
      >
        {title}
      </p>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#f5f0e8]/70">
        {value || "未設定"}
      </p>
    </div>
  )
}