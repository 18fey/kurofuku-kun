"use client"

import { useState } from "react"

type OcrType = "business_card" | "receipt"

export default function UploadPage() {
  const [type, setType] = useState<OcrType>("business_card")
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [saved, setSaved] = useState(false)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (!selected) return

    setFile(selected)
    setPreviewUrl(URL.createObjectURL(selected))
    setResult(null)
    setSaved(false)
  }

  async function handleAnalyze() {
    if (!file) return

    setLoading(true)
    setSaved(false)

    const formData = new FormData()
    formData.append("file", file)
    formData.append("type", type)

    const res = await fetch("/api/ocr", {
      method: "POST",
      body: formData,
    })

    const data = await res.json()
    setResult(data.result)
    setLoading(false)
  }

  function updateField(key: string, value: string) {
    setResult((prev: any) => ({
      ...prev,
      [key]: value,
    }))
  }

  async function handleSave() {
    if (!result) return

    const res = await fetch("/api/ocr/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(result),
    })

    const data = await res.json()

    if (data.success) {
      setSaved(true)
    } else {
      alert("保存失敗")
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a1a] px-4 pb-24 pt-6 text-[#f5f0e8]">
      <div className="mx-auto max-w-[430px]">
        <p className="text-sm text-[#c9a84c]">黒服くん OCR</p>
        <h1 className="mt-2 text-3xl font-bold">写真アップロード</h1>
        <p className="mt-2 text-sm text-[#f5f0e8]/60">
          名刺・伝票・領収書を撮って、AIで下書き情報に変換します。
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              setType("business_card")
              setResult(null)
              setSaved(false)
            }}
            className={`rounded-2xl border p-4 text-left ${
              type === "business_card"
                ? "border-[#c9a84c] bg-[#c9a84c] text-[#0a0a1a]"
                : "border-white/10 bg-[#12122a]"
            }`}
          >
            <div className="text-lg font-bold">名刺を撮る</div>
            <div className="mt-1 text-xs opacity-70">名前・会社・役職</div>
          </button>

          <button
            onClick={() => {
              setType("receipt")
              setResult(null)
              setSaved(false)
            }}
            className={`rounded-2xl border p-4 text-left ${
              type === "receipt"
                ? "border-[#c9a84c] bg-[#c9a84c] text-[#0a0a1a]"
                : "border-white/10 bg-[#12122a]"
            }`}
          >
            <div className="text-lg font-bold">伝票を撮る</div>
            <div className="mt-1 text-xs opacity-70">
              日付・係名・顧客・金額
            </div>
          </button>
        </div>

        <div className="mt-6 rounded-3xl bg-[#12122a] p-5">
          <label className="block">
            <span className="text-sm font-bold">写真アップロード</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-3 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#c9a84c] file:px-4 file:py-2 file:font-bold file:text-[#0a0a1a]"
            />
          </label>

          {previewUrl && (
            <img
              src={previewUrl}
              alt="preview"
              className="mt-4 max-h-72 w-full rounded-2xl object-cover"
            />
          )}

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="mt-5 w-full rounded-2xl bg-[#c9a84c] py-4 font-bold text-[#0a0a1a] disabled:opacity-40"
          >
            {loading ? "AI解析中..." : "AI解析する"}
          </button>
        </div>

        {result && (
          <div className="mt-6 rounded-3xl border border-[#c9a84c]/30 bg-[#12122a] p-5">
            <h2 className="text-xl font-bold">解析結果プレビュー</h2>
            <p className="mt-1 text-xs text-[#f5f0e8]/50">
              内容を確認して、必要なら修正してください。
            </p>

            <div className="mt-5 space-y-4">
              {type === "business_card" ? (
                <>
                  <InputField
                    label="名前"
                    value={result.name}
                    onChange={(v) => updateField("name", v)}
                  />
                  <InputField
                    label="会社名"
                    value={result.company}
                    onChange={(v) => updateField("company", v)}
                  />
                  <InputField
                    label="役職"
                    value={result.position}
                    onChange={(v) => updateField("position", v)}
                  />
                  <InputField
                    label="電話番号"
                    value={result.phone}
                    onChange={(v) => updateField("phone", v)}
                  />
                  <InputField
                    label="メール"
                    value={result.email}
                    onChange={(v) => updateField("email", v)}
                  />
                </>
              ) : (
                <>
                  <InputField
                    label="来店日"
                    value={result.date}
                    onChange={(v) => updateField("date", v)}
                  />
                  <InputField
                    label="係名"
                    value={result.staff_name}
                    onChange={(v) => updateField("staff_name", v)}
                  />
                  <InputField
                    label="顧客名"
                    value={result.customer_name}
                    onChange={(v) => updateField("customer_name", v)}
                  />
                  <InputField
                    label="人数"
                    value={result.people_count}
                    onChange={(v) => updateField("people_count", v)}
                  />
                  <InputField
                    label="金額"
                    value={result.amount}
                    onChange={(v) => updateField("amount", v)}
                  />
                  <InputField
                    label="明細"
                    value={result.raw_items}
                    onChange={(v) => updateField("raw_items", v)}
                  />
                </>
              )}

              <label className="block">
                <span className="text-sm text-[#f5f0e8]/70">メモ</span>
                <textarea
                  value={result.memo ?? ""}
                  onChange={(e) => updateField("memo", e.target.value)}
                  className="mt-2 min-h-24 w-full rounded-2xl border border-white/10 bg-[#0a0a1a] px-4 py-3 text-sm outline-none focus:border-[#c9a84c]"
                />
              </label>
            </div>

            <button
              onClick={handleSave}
              className="mt-6 w-full rounded-2xl bg-[#c9a84c] py-4 font-bold text-[#0a0a1a]"
            >
              確認して保存
            </button>

            {saved && (
              <p className="mt-4 text-center text-sm text-[#c9a84c]">
                保存しました。顧客情報と来店ログに反映されます。
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

function InputField({
  label,
  value,
  onChange,
}: {
  label: string
  value?: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-sm text-[#f5f0e8]/70">{label}</span>
      <input
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-[#0a0a1a] px-4 py-3 text-sm outline-none focus:border-[#c9a84c]"
      />
    </label>
  )
}