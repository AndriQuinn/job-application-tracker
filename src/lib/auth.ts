
import { SupabaseClient, User } from "@supabase/supabase-js"
import { AppError } from "./errors"

export async function requireUser(supabaseServer: SupabaseClient): Promise<User> {
    const { data: { user } } = await supabaseServer.auth.getUser()
    if (!user) {

        throw new AppError("You must be logged in to do this", "AUTH")
    }
    
    return user
}
