import Link from "next/link"
import { createClient } from "@/lib/supabase/server"

export default async function CustomersPage() {
  const supabase = await createClient()

  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .order("vip_level", { ascending: false })

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 px-3 py-1 text-xs text-[#c9a84c]">
          ♙ Customer Ledger
        </div>

        <h1 className="mt-4 text-[34px] font-bold leading-tight tracking-tight">
          顧客リスト
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#f5f0e8]/50">
          幹・枝・最終来店・温度感を見て、係を切らさないための顧客台帳。
        </p>
      </header>

      <div className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold">登録顧客</p>
            <p className="mt-1 text-xs text-[#f5f0e8]/40">
              {customers?.length ?? 0}人
            </p>
          </div>

          <Link
            href="/customers/new"
            className="rounded-full bg-[#c9a84c] px-4 py-2 text-xs font-bold text-[#050507]"
          >
            顧客追加
          </Link>
        </div>

        <div className="space-y-3">
          {customers?.map((customer: any) => (
            <Link
              key={customer.id}
              href={`/customers/${customer.id}`}
              className="block rounded-[24px] border border-white/10 bg-white/[0.04] p-4 transition active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#c9a84c]/15 text-[#c9a84c]">
                  ♙
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-bold">
                      {customer.nickname || customer.name}
                    </p>

                    <span className="rounded-full bg-[#c9a84c]/15 px-2 py-0.5 text-[10px] font-bold text-[#c9a84c]">
                      VIP {customer.vip_level ?? "-"}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-xs text-[#f5f0e8]/45">
                    {customer.occupation || "職業未設定"}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-[#f5f0e8]/35">
                      最終来店 {customer.last_visit_date || "未記録"}
                    </span>

                    <span className="text-[#c9a84c]">
                      温度 {customer.warmth_level ?? "-"} / 5
                    </span>
                  </div>
                </div>

                <span className="pt-4 text-[#f5f0e8]/25">›</span>
              </div>
            </Link>
          ))}

          {!customers?.length && (
            <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 text-center">
              <p className="font-bold">顧客がまだ登録されていません</p>
              <p className="mt-2 text-sm text-[#f5f0e8]/45">
                まずは1人登録して、来店ログと御礼文生成を試しましょう。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}