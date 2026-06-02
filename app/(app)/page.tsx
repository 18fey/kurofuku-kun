import Link from "next/link"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const today = new Date()
  const todayString = today.toISOString().split("T")[0]
  const todayMMDD = `${String(today.getMonth() + 1).padStart(2, "0")}-${String(
    today.getDate()
  ).padStart(2, "0")}`

  const isBeginningOfMonth = today.getDate() <= 5

  const { data: thankYouTasks } = await supabase
    .from("tasks")
    .select(`
      *,
      customers (
        id,
        name,
        nickname
      )
    `)
    .eq("task_type", "thank_you")
    .eq("status", "pending")
    .lte("due_date", todayString)

  const { data: birthdayCustomers } = await supabase
    .from("customers")
    .select("*")
    .eq("birthday", todayMMDD)

  const { data: monthlyTasks } = await supabase
    .from("tasks")
    .select(`
      *,
      customers (
        id,
        name,
        nickname
      )
    `)
    .eq("task_type", "monthly_checkin")
    .eq("status", "pending")
    .lte("due_date", todayString)

  const { data: reminderTasks } = await supabase
    .from("tasks")
    .select(`
      *,
      customers (
        id,
        name,
        nickname
      )
    `)
    .eq("task_type", "reminder")
    .eq("status", "pending")
    .lte("due_date", todayString)

  const totalTasks =
    (thankYouTasks?.length ?? 0) +
    (birthdayCustomers?.length ?? 0) +
    (monthlyTasks?.length ?? 0) +
    (reminderTasks?.length ?? 0)

  return (
    <div className="space-y-6">
      <section className="pt-1">
        <p className="text-sm text-[#f5f0e8]/45">おはようございます</p>

        <div className="mt-2 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">今日やること</h1>
            <p className="mt-2 text-sm text-[#f5f0e8]/50">
              {totalTasks}件の連絡があります
            </p>
          </div>

          <Link
            href="/visits/new"
            className="rounded-full bg-[#c9a84c] px-4 py-2 text-xs font-bold text-[#050507]"
          >
            ＋ 来店
          </Link>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          <MiniStat label="御礼" value={thankYouTasks?.length ?? 0} />
          <MiniStat label="誕生日" value={birthdayCustomers?.length ?? 0} />
          <MiniStat label="月初" value={monthlyTasks?.length ?? 0} />
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">今日送る人</h2>
            <p className="mt-1 text-xs text-[#f5f0e8]/45">
              事実ベースの連絡だけを表示します
            </p>
          </div>

          <Link href="/messages" className="text-xs font-bold text-[#c9a84c]">
            すべて見る
          </Link>
        </div>

        <div className="space-y-3">
          {thankYouTasks?.map((task: any) => (
            <TaskCard
              key={task.id}
              href={`/messages/${task.id}`}
              tag="来店お礼"
              priority="最優先"
              title={`${task.customers?.nickname || task.customers?.name}さん`}
              subtitle="昨日の来店後。温度が落ちる前に送る。"
            />
          ))}

          {birthdayCustomers?.map((customer: any) => (
            <TaskCard
              key={customer.id}
              href={`/messages/${customer.id}`}
              tag="誕生日"
              priority="今日"
              title={`${customer.nickname || customer.name}さん`}
              subtitle="営業感を出さず、自然にお祝い。"
            />
          ))}

          {monthlyTasks?.map((task: any) => (
            <TaskCard
              key={task.id}
              href={`/messages/${task.id}`}
              tag="月初連絡"
              priority="今月"
              title={`${task.customers?.nickname || task.customers?.name}さん`}
              subtitle="月初の軽い近況連絡。自然に思い出してもらう。"
            />
          ))}

          {reminderTasks?.map((task: any) => (
            <TaskCard
              key={task.id}
              href={`/messages/${task.id}`}
              tag="リマインド"
              priority="期限切れ"
              title={`${task.customers?.nickname || task.customers?.name}さん`}
              subtitle={task.notes || "忘れないうちに対応。"}
            />
          ))}

          {totalTasks === 0 && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 text-center">
              <p className="font-bold">今日は落ち着いてます</p>
              <p className="mt-2 text-sm text-[#f5f0e8]/45">
                来店ログを入れると、明日の御礼タスクが自動で出ます。
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#0d0d13] p-5">
        <h2 className="text-lg font-bold">クイックアクション</h2>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <QuickAction href="/customers" emoji="👥" label="顧客一覧" />
          <QuickAction href="/visits/new" emoji="➕" label="来店入力" />
          <QuickAction href="/messages" emoji="💬" label="AI文面" />
          <QuickAction href="/upload" emoji="📷" label="写真から入力" />
        </div>
      </section>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] p-3">
      <p className="text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-[#f5f0e8]/45">{label}</p>
    </div>
  )
}

function TaskCard({
  href,
  tag,
  priority,
  title,
  subtitle,
}: {
  href: string
  tag: string
  priority: string
  title: string
  subtitle: string
}) {
  return (
    <Link
      href={href}
      className="block rounded-[24px] border border-white/10 bg-white/[0.04] p-4 transition active:scale-[0.99]"
    >
      <div className="mb-3 flex gap-2">
        <span className="rounded-full bg-[#c9a84c]/15 px-3 py-1 text-[11px] font-bold text-[#c9a84c]">
          {tag}
        </span>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-[#f5f0e8]/60">
          {priority}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-bold">{title}</p>
          <p className="mt-1 text-xs text-[#f5f0e8]/45">{subtitle}</p>
        </div>
        <span className="text-xl text-[#f5f0e8]/30">›</span>
      </div>
    </Link>
  )
}

function QuickAction({
  href,
  emoji,
  label,
}: {
  href: string
  emoji: string
  label: string
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm font-bold transition active:scale-[0.98]"
    >
      <div className="text-xl">{emoji}</div>
      <div className="mt-2">{label}</div>
    </Link>
  )
}