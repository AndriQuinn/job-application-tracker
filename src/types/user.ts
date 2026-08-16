import { Database } from "./supabase"

export type User = {
    user_id: string | null | undefined
    name: string | null | undefined
    email: string | null | undefined
    avatar_url?: string | null | undefined
    provider: string | null | undefined
    password?: string | null | undefined
}

export type UserStat = {
    applied: number
    interview: number
    offer: number
    rejected: number
    total: number
}

export type ApplicationBoxInfo = Pick<Application, "application_id" | "company" | "position" | "status" | "date_added">

export type StatusType = "applied" | "interview" | "offer" | "rejected";

export type ProfileBarProps = Partial<Pick<User, "name" | "email" | "avatar_url" | "user_id">>

export type Application = Database['public']['Tables']['applications']['Row']

export type ApplicationsByStatus = {
    applied:  Application[],
    interview:  Application[],
    offer:  Application[],
    rejected:  Application[],
}