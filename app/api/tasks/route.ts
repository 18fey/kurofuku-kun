import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

function toYMD(date: Date) {
  return date.toISOString().slice(0, 10)
}

function toMMDD(date: Date) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`
}

async function hasPendingTask(
  supabase: any,
  userId: string,
  customerId: string,
  taskType: string,
  dueDate: string
) {
  const { data } = await supabase
    .from("tasks")
    .select("id")
    .eq("user_id", userId)
    .eq("customer_id", customerId)
    .eq("task_type", taskType)
    .eq("due_date", dueDate)
    .eq("status", "pending")
    .maybeSingle()

  return !!data
}

export async function POST() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const today = new Date()
  const todayYMD = toYMD(today)
  const todayMMDD = toMMDD(today)
  const isBeginningOfMonth = today.getDate() <= 5

  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const yesterdayYMD = toYMD(yesterday)

  const tasksToInsert: any[] = []

  // 1. 前日来店 → thank_you
  const { data: visits } = await supabase
    .from("visits")
    .select("id, customer_id, visit_date")
    .eq("user_id", user.id)
    .eq("visit_date", yesterdayYMD)

  for (const visit of visits ?? []) {
    const exists = await hasPendingTask(
      supabase,
      user.id,
      visit.customer_id,
      "thank_you",
      todayYMD
    )

    if (!exists) {
      tasksToInsert.push({
        user_id: user.id,
        customer_id: visit.customer_id,
        visit_id: visit.id,
        task_type: "thank_you",
        due_date: todayYMD,
        status: "pending",
        notes: "前日来店のお礼",
      })
    }
  }

  // 2. 今日誕生日 → birthday
  const { data: birthdayCustomers } = await supabase
    .from("customers")
    .select("id")
    .eq("user_id", user.id)
    .eq("birthday", todayMMDD)

  for (const customer of birthdayCustomers ?? []) {
    const exists = await hasPendingTask(
      supabase,
      user.id,
      customer.id,
      "birthday",
      todayYMD
    )

    if (!exists) {
      tasksToInsert.push({
        user_id: user.id,
        customer_id: customer.id,
        task_type: "birthday",
        due_date: todayYMD,
        status: "pending",
        notes: "今日誕生日",
      })
    }
  }

  // 3. 月初連絡 → monthly_checkin
  // LINE履歴がないので「30日未連絡」は使わない。
  // 代わりに毎月1〜5日にVIP顧客へ軽い近況連絡を出す。
  if (isBeginningOfMonth) {
    const { data: monthlyCustomers } = await supabase
      .from("customers")
      .select("id, vip_level")
      .eq("user_id", user.id)
      .gte("vip_level", 4)

    for (const customer of monthlyCustomers ?? []) {
      const exists = await hasPendingTask(
        supabase,
        user.id,
        customer.id,
        "monthly_checkin",
        todayYMD
      )

      if (!exists) {
        tasksToInsert.push({
          user_id: user.id,
          customer_id: customer.id,
          task_type: "monthly_checkin",
          due_date: todayYMD,
          status: "pending",
          notes: "月初の近況連絡",
        })
      }
    }
  }

  // 4. reminder は既存pendingを拾うだけなので新規作成なし

  if (tasksToInsert.length > 0) {
    const { error } = await supabase.from("tasks").insert(tasksToInsert)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  return NextResponse.json({
    ok: true,
    created: tasksToInsert.length,
    tasks: tasksToInsert,
  })
}