import "@/app/globals.css";
import { getAllApplicationsByStatus } from "@/lib/dal";
import ApplicationPage from "./ApplicationPage";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Traba: Applications",
};

export default async function Page() {

    const { applied, interview, offer, rejected } = await getAllApplicationsByStatus()

    return (
        <ApplicationPage 
            applications={{ applied, interview, offer, rejected }}  
        />
    )
}
