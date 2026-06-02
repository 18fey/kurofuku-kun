import Link from "next/link"
import { createClient } from "@/lib/supabase/server"

export default async function MessagesPage() {
  const supabase = await createClient()

  const { data: messages } = await supabase
    .from("messages")
    .select(`
      *,
      customers (
        id,
        name,
        nickname
      )
    `)
    .order("created_at", {
      ascending: false,
    })

  return (
    <div className="pb-24">
      <div>
        <h1 className="text-3xl font-bold text-[#c9a84c]">
          メッセージ履歴
        </h1>

        <p className="mt-2 text-sm text-[#f5f0e8]/60">
          Message History
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {messages?.map((message: any) => (
          <Link
            key={message.id}
            href={`/messages/${message.customer_id}`}
            className="block rounded-2xl bg-[#12122a] p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {message.customers?.nickname ||
                    message.customers?.name ||
                    "名前未設定"}
                </p>

                <p className="mt-1 text-xs text-[#c9a84c]">
                  {message.message_type || "未分類"}
                </p>
              </div>

              <p className="shrink-0 text-xs text-[#f5f0e8]/40">
                {message.created_at
                  ? new Date(message.created_at).toLocaleDateString("ja-JP")
                  : "日付なし"}
              </p>
            </div>

            <p className="mt-4 line-clamp-4 whitespace-pre-wrap text-sm text-[#f5f0e8]/80">
              {message.sent_text || message.generated_text || "本文なし"}
            </p>
          </Link>
        ))}

        {!messages?.length && (
          <div className="rounded-2xl bg-[#12122a] p-6 text-center text-sm text-[#f5f0e8]/50">
            まだ履歴がありません
          </div>
        )}
      </div>
    </div>
  )
}