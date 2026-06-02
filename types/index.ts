export type Profile = {
  id: string
  user_id: string
  display_name: string
  store_name: string | null
  my_personality_note: string | null
  created_at: string
}

export type Customer = {
  id: string
  user_id: string

  name: string
  nickname: string | null

  age_range: string | null
  occupation: string | null
  birthday: string | null

  favorite_drinks: string | null
  favorite_topics: string | null
  ng_topics: string | null

  vip_level: number
  warmth_level: number

  preferred_distance: "close" | "normal" | "formal"

  notes: string | null

  last_visit_date: string | null
  last_contact_date: string | null

  created_at: string
  updated_at: string
}

export type Visit = {
  id: string
  user_id: string
  customer_id: string

  visit_date: string

  visit_type:
    | "同伴"
    | "本指名"
    | "フリー"
    | "紹介"
    | "その他"

  topics_discussed: string | null
  customer_mood: string | null
  memorable_moments: string | null
  next_hook: string | null

  next_visit_likelihood: "high" | "mid" | "low"

  message_tone:
    | "上品"
    | "可愛い"
    | "色気あり"
    | "距離感近め"
    | "控えめ"
    | "営業感なし"

  created_at: string
}

export type Task = {
  id: string
  user_id: string
  customer_id: string
  visit_id: string | null

  task_type:
    | "thank_you"
    | "birthday"
    | "reconnect"
    | "reminder"
    | "event"

  due_date: string

  status:
    | "pending"
    | "done"
    | "skipped"

  notes: string | null

  created_at: string
  completed_at: string | null
}

export type Message = {
  id: string
  user_id: string

  customer_id: string
  task_id: string | null

  message_type:
    | "御礼"
    | "誕生日"
    | "久しぶり"
    | "イベント"
    | "その他"

  generated_text: string | null
  sent_text: string | null

  copied_at: string | null
  sent_at: string | null
  marked_sent_at: string | null

  has_reply: boolean

  reply_memo: string | null
  next_action: string | null
  next_contact_date: string | null

  created_at: string
}