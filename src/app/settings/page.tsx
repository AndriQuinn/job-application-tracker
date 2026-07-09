import "@/app/globals.css";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import SettingsPage from "./SettingsPage";

export default async function Page() {

    const supabase = await createSupabaseServerClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    return (
        <SettingsPage 
            profile={{
                name: user!.user_metadata.full_name,
                email: user!.email,
                avatar_url: user!.user_metadata.avatar_url
            }}

        />
    )
}
