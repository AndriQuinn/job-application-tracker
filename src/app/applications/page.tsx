import "@/app/globals.css";
import AppSideBar from "@/components/layout/AppSideBar";
import { auth } from "@/lib/auth";
import { robotoCondensed } from "@/fonts/Fonts";
import LinkButton from "@/components/buttons/LinkButton";
import { Plus } from "lucide-react";
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
import { ApplicationInfo, StatusType } from "@/types";
import { Calendar } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import { getAllApplicationsByStatus } from "@/lib/dal";
import { supabase } from "@/lib/supabase";

export default async function ApplicationsPage() {

    const session = await auth()

    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar  name={session!.user?.name} email={session!.user?.email} avatar_url={session!.user?.avatar_url}/>
            <ApplicationSection userId={session!.user.providerAccountId}/>
        </div>
    )
}

async function ApplicationSection({userId} : {userId : string}) {

    const { applied, interview, offer, rejected } = await getAllApplicationsByStatus(userId)
    
    return  (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8">
            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-3xl font-semibold  ${robotoCondensed}`}> Applications</h1> 
                    {/* <h2 className="text-gray text-md">  </h2> */}
                </div>
                <LinkButton icon={Plus}label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>
            <div className="grid grid-cols-4 gap-x-5">
                <ApplicationPanel status={'applied'} applicationList={applied}/>
                <ApplicationPanel status={'interview'} applicationList={interview}/>
                <ApplicationPanel status={'offer'} applicationList={offer}/>
                <ApplicationPanel status={'rejected'} applicationList={rejected}/>
            </div>
        </main>
    )
}

function ApplicationPanel({ status, applicationList} : {status: StatusType, applicationList: ApplicationInfo[]}) {
    return (
        <div className="flex flex-col justify-center items-center p-2 bg-surface2 rounded-md gap-y-4 border border-black">
            <div className="flex flex-row justfy-self-start items-center gap-x-2 w-full">
                <StatusIndicatorComponent status={status}/>
                <h3 className="text-xs font-semibold uppercase text-left"> {status} </h3>
            </div>
            {(applicationList ?? []).map((application, index) => (
                <ApplicationBox application={application} key={index}/>
            ))}
        </div>
    )
}

function ApplicationBox({application} : {application: ApplicationInfo}) {
    return (
        <div className="flex flex-col bg-white">
            <div className="flex flex-col">
                <h3 className="text-xs font-semibold"> {application.company}</h3>
                <p className="text-xs text-gray"> {application.position}</p>
            </div>
            <div className="flex flex-row justify-between items-center">
                <span>
                    <IconComponent icon={Calendar} alt="calendar-icon"/>
                    <p> {application.date_added} </p>
                </span>
                <StatusBadge status={application.status}/>
            </div>
        </div>
    )
}