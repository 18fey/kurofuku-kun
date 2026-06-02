import OpenAI from "openai"
import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"
import { buildMessagePrompt } from "@/lib/prompts/message-prompts"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      messageType,
      customerId,
      visitId,
    } = body

    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()

    // customer
    const { data: customer, error: customerError } =
      await supabase
        .from("customers")
        .select("*")
        .eq("id", customerId)
        .single()

    if (customerError || !customer) {
      return NextResponse.json(
        {
          error: "顧客データが見つかりません",
        },
        { status: 404 }
      )
    }

    // visit
    let visit: any = null

    if (visitId) {
      const { data } = await supabase
        .from("visits")
        .select("*")
        .eq("id", visitId)
        .single()

      visit = data
    }

    // prompt
    const prompt = buildMessagePrompt({
      messageType,

      myName:
        profile?.display_name || "ホステス",

      customerName: customer.name,

      nickname: customer.nickname,

      visitDate: visit?.visit_date,

      visitType: visit?.visit_type,

      topicsDiscussed:
        visit?.topics_discussed,

      memorableMoments:
        visit?.memorable_moments,

      nextHook: visit?.next_hook,

      messageTone:
        visit?.message_tone,

      preferredDistance:
        customer?.preferred_distance,

      ngTopics:
        customer?.ng_topics,
    })

    // OpenAI
    const completion =
      await openai.chat.completions.create({
        model: "gpt-4.1-mini",

        messages: [
          {
            role: "system",
            content:
              "あなたは銀座高級クラブの一流ホステス専属AIです。絵文字なども多少入れつつ少し女性らしさが残るけれども丁寧で洗練されているようにしてください",
          },
          {
            role: "user",
            content: prompt,
          },
        ],

        response_format: {
          type: "json_object",
        },

        temperature: 0.9,
      })

    const content =
      completion.choices[0]?.message?.content

    if (!content) {
      return NextResponse.json(
        {
          error:
            "AIレスポンスが空でした",
        },
        { status: 500 }
      )
    }

    let parsed

    try {
      parsed = JSON.parse(content)
    } catch (parseError) {
      console.error(parseError)

      return NextResponse.json(
        {
          error:
            "AIレスポンスの解析に失敗しました",
        },
        { status: 500 }
      )
    }

    return NextResponse.json(parsed)
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        error:
          "メッセージ生成に失敗しました",
      },
      { status: 500 }
    )
  }
}