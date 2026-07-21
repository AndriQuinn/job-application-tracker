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

export type ApplicationInfo = {
    application_id: string
    company: string
    position: string
    status: StatusType
    date_added: string
}

export type StatusType = "applied" | "interview" | "offer" | "rejected";

export type ProfileBarProps = Partial<Pick<User, "name" | "email" | "avatar_url">>
