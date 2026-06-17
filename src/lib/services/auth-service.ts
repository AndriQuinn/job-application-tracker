import { supabase } from "../supabase";
import { User } from "@/types";

export async function syncUser(user: User) {
    
    await supabase
        .from('users')
        .upsert({
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            avatar_url: user.avatar_url,
            provider: user.provider,
        })
}