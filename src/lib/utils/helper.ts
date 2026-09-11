import { User } from "@supabase/supabase-js"
import { ProfileBarProps } from "@/types"

export function normalizeProfileInfo(user: User | undefined): ProfileBarProps | undefined {

    if (!user) return undefined

    return {
        name: (user!.user_metadata.full_name  ?? user!.user_metadata.user_name  ) ?? "John Doe",
        user_id: user?.id,
        email: user!.email ?? "hidden",
        avatar_url: user!.user_metadata.avatar_url
    } as ProfileBarProps
}
