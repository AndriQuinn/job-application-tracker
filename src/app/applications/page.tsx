import "@/app/globals.css";
import { getAllApplicationsByStatus } from "@/lib/dal";
import { createSupabaseServerClient } from "@/lib/supabase";
import ApplicationPage from "./ApplicationPage";
import { ApplictionSectionProps } from "./ApplicationProps";

export default async function Page() {

    const supabase = await createSupabaseServerClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    const { applied, interview, offer, rejected, stats } = await getAllApplicationsByStatus()

    return (
        <>
            <ApplicationPage 
            profile={{
                name: user!.user_metadata.full_name,
                email: user!.email,
                avatar_url: user!.user_metadata.avatar_url
            }}
            applications={{ applied, interview, offer, rejected, stats } as ApplictionSectionProps}  
        />
        </>
    )
}
