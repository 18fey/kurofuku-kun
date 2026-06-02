import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()

  try {
    if (body.type === "business_card") {
      const { error } = await supabase.from("customers").insert({
        user_id: user.id,
        name: body.name ?? "",
        company: body.company || null,
        occupation: body.position || null,
        phone: body.phone || null,
        email: body.email || null,
        notes: body.memo || null,
      })

      if (error) throw error
    }

    if (body.type === "receipt") {
      let customerId = body.customer_id || null
      const customerName = body.customer_name || null

      if (!customerId && customerName) {
        const { data: existingCustomer, error: findError } = await supabase
          .from("customers")
          .select("id")
          .eq("user_id", user.id)
          .eq("name", customerName)
          .maybeSingle()

        if (findError) throw findError

        if (existingCustomer) {
          customerId = existingCustomer.id
        } else {
          const { data: newCustomer, error: createError } = await supabase
            .from("customers")
            .insert({
              user_id: user.id,
              name: customerName,
              notes: body.memo || null,
            })
            .select("id")
            .single()

          if (createError) throw createError
          customerId = newCustomer.id
        }
      }

      const { error } = await supabase.from("visits").insert({
        user_id: user.id,
        customer_id: customerId,
        customer_name: customerName,
        visit_date: body.date || null,
        visit_type: body.visit_type || "フリー",
        staff_name: body.staff_name || null,
        amount: body.amount || null,
        people_count: body.people_count || null,
        raw_items: body.raw_items || null,
        memorable_moments: body.memo || null,
        source: "ocr",
      })

      if (error) throw error
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("OCR_SAVE_ERROR:", error)

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}