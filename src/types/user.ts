
export type User = {
    id: string | null | undefined
    name: string | null | undefined
    email: string | null | undefined
    first_name?: string | null | undefined
    last_name?: string | null | undefined
    avatar_url?: string | null | undefined
    provider: string | null | undefined
    password?: string | null | undefined
}