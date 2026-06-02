import { NextResponse } from "next/server"
import OpenAI from "openai"
import { createClient } from "@/lib/supabase/server"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const type = formData.get("type") as string | null

    if (!file || !type) {
      return NextResponse.json(
        { error: "file and type are required" },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString("base64")
    const mimeType = file.type || "image/png"

    const imageUrl = `data:${mimeType};base64,${base64}`

    const prompt =
      type === "business_card"
        ? `画像は名刺です。JSONのみ返してください。
{
  "type": "business_card",
  "name": "",
  "company": "",
  "position": "",
  "phone": "",
  "email": "",
  "memo": ""
}`
        : `画像は領収書または伝票です。JSONのみ返してください。
{
  "type": "receipt",
  "date": "",
  "amount": "",
  "people_count": "",
  "customer_name": "",
  "memo": ""
}`

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    })

    const raw = completion.choices[0]?.message?.content ?? "{}"
    const parsed = JSON.parse(raw)

    return NextResponse.json({
      ok: true,
      result: {
        ...parsed,
        type,
      },
    })
  } catch (error: any) {
    console.error("OCR_ERROR:", error)

    return NextResponse.json(
      {
        error: error.message ?? "OCR failed",
      },
      { status: 500 }
    )
  }
}