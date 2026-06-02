export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">
        設定
      </h1>

      <div className="rounded-3xl border border-white/10 bg-[#0d0d13] p-5">
        <h2 className="font-bold">
          アカウント
        </h2>

        <p className="mt-2 text-sm text-white/50">
          メールアドレス確認
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#0d0d13] p-5">
        <h2 className="font-bold">
          データ管理
        </h2>

        <p className="mt-2 text-sm text-white/50">
          顧客データ・来店履歴
        </p>
      </div>

      <button className="w-full rounded-2xl bg-red-500 py-3 font-bold">
        ログアウト
      </button>
    </div>
  )
}