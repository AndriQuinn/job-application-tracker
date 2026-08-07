import "@/app/globals.css";
import { getAllApplicationsByStatus } from "@/lib/dal";
import ApplicationPage from "./ApplicationPage";

export default async function Page() {

    const { applied, interview, offer, rejected, stats } = await getAllApplicationsByStatus()

    return (
        <ApplicationPage 
            applications={{ applied, interview, offer, rejected, stats }}  
        />
    )
}
