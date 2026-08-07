import "@/app/globals.css";
import LinkButton from "@/components/buttons/LinkButton";
import IconComponent from "@/components/IconComponent.";
import AppSideBar from "@/components/layout/AppSideBar";
import { ArrowUp, LucideIcon } from "lucide-react";
import { Plus, Folder, Clock, Activity, Coffee } from "lucide-react";
import { getApplicationStats, getRecentApplicaiton } from "@/lib/dal";
import { robotoCondensed } from "@/fonts/Fonts";
import { StatusIndicatorComponent} from "@/components/Status";
import { UserStat, StatusType } from "@/types";
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { Suspense } from "react";

type MetricCardProps = {
    icon?: LucideIcon | string
    label: string
    value: number
    report?: number
}

type DashBoardProps = {
    name: string
    userStat: { allTime: UserStat, weekly: UserStat }
    userId: string
}

export default async function DashBoardPage() {

    const supabase = await createSupabaseServerClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    const userStat = await getApplicationStats()
    // console.log(userStat)
    
    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar/>
            <DashBoardContent name={(user!.user_metadata.full_name || user!.user_metadata.user_name) ?? "John Doe"} userStat={userStat} userId={user!.id}/>
        </div>
    )
}

function DashBoardContent({ name, userStat} : DashBoardProps) {
    
    return (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8">

            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Dashboard</h1>
                    <h2 className="text-gray text-sm"> Welcome back, <span className="capitalize"> {name} </span> </h2>
                </div>
                <LinkButton href={"/add-application"} icon={Plus} label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>

            <MetricSection userStat={userStat}/>

            <div className="grid grid-cols-6 gap-x-5">
                <RecentActivitiesSection/>
                <PipelineSection allTime={userStat.allTime}/>
            </div>

        </main>
    )
}

// ========== Page Sections ==========

function MetricSection({userStat}: {userStat: { allTime: UserStat, weekly: UserStat }}) {

    const { allTime, weekly } = userStat
    const responseRate = Math.round( ((allTime.interview + allTime.offer + allTime.rejected) / allTime.total) * 100) ?? 0


    const totalApplied = allTime.applied + allTime.interview + allTime.rejected

    return (
        <section className="grid grid-cols-4 gap-x-5 ">
            <MetricCard icon={Folder} label="Total applied" value={totalApplied} report={weekly.total - allTime.offer}/>
            <MetricCard icon={Clock} label="Interviews" value={allTime.interview} report={weekly.interview}/>
            <MetricCard icon={Activity} label="Response rate" value={responseRate}/>
            <MetricCard icon={Coffee} label="Offers" value={allTime.offer} report={weekly.offer}/>
        </section>
    )
}

function MetricCard({ icon, label, value, report = 0 } : MetricCardProps) {
    return (
        <div className="flex flex-col items-start gap-y-2 bg-white p-5 rounded-xl border border-surface-border">
            <div className="flex flex-row text-gray items-center" >
                <IconComponent icon={icon} className="me-1" size={12}/>
                <h2 className={`text-xs ${robotoCondensed}`}> {label} </h2>
            </div>
            <h3 className="text-3xl font-semibold"> {(value) ? value : "-.-"} </h3>
            <h3 className={`text-xs ${report > 0 ? "text-green-700" : "text-gray/80 "}`}> 
                {(report) > 0 ? 
                <span className="flex flex-row items-center gap-x-1">
                    <IconComponent icon={ArrowUp} size={14}/> {report + " this week" }
                </span>
                : 
                ""} 
            </h3>
        </div>
    )
}

async function RecentActivitiesSection() {

    const recentApplications = await getRecentApplicaiton()

    return (
        <section className="flex flex-col col-span-4 bg-white border border-surface-border rounded-xl p-5">
            <header className="flex flex-row justify-between mb-4">
                <h2 className={`font-semibold ${robotoCondensed}`}> Recent acitivity </h2>
                <LinkButton label="View all" className="text-blue" href="/applications"/>
                
            </header>
            <Suspense fallback={<SimpleSkeletonLoader/>}>
            <div>
                {recentApplications.length > 0 && (
                    recentApplications.map((item, index) => (
                        <div key={index}>
                            <StatusContent status={item.status!} company={item.company!} position={item.position!} applicationId={item.application_id!}/>
                            {index < recentApplications.length - 1  ? <div className="h-[1px] w-full bg-surface-border"></div> : ""}
                        </div>
                        
                    ))
                )}
            </div>
            </Suspense>
        </section>
    )
}

function PipelineSection({allTime} : { allTime: UserStat}) {

    return (
        <section className="flex flex-col col-span-2 bg-white border border-surface-border rounded-xl p-5">
            <header className="flex flex-row justify-between mb-5">
                <h2 className="font-semibold"> Pipeline </h2>
                <LinkButton label="Open board" className="text-blue" href="/applications"/>
            </header>
            <div className="flex flex-col gap-y-5">
                <PipelineBar name="Applied" value={allTime.applied} status={"applied"}/>
                <PipelineBar name="Interview" value={allTime.interview} status={"interview"}/>
                <PipelineBar name="Offers" value={allTime.offer} status={"offer"}/>
                <PipelineBar name="Rejected" value={allTime.rejected} status={"rejected"}/>
            </div>
        </section>
    )
}

// ========== Page Components ==========

function PipelineBar({name, value, status}: {name: string, value: number, status: StatusType}) {
    return (
        <div className="flex flex-row justify-between items-center p-3 bg-surface2 rounded-md">
            <div className="flex flex-row items-center gap-x-2">
                <StatusIndicatorComponent status={status}/>
                <h3 className="text-md "> {name} </h3>
            </div>
            <span className="font-semibold"> {value} </span>
        </div>
    )
}

function StatusContent({ status, company, position, applicationId }: {status: StatusType, company: string, position: string, applicationId: string}) {
    return (
        <LinkButton href={`/applications/${applicationId}`} className="flex flex-row justify-start items-center p-3 gap-x-4 rounded-md">
            <StatusIndicatorComponent status={status}/>
            <div className="flex flex-col">
                {status === 'applied' && <h3 className="text-md text-semibold"> Applied — {company}</h3>}
                {status === 'interview' && <h3 className="text-md text-semibold"> Interview schedueled — {company}</h3>}
                {status === 'offer' && <h3 className="text-md text-semibold"> Offer received — {company}</h3>}
                {status === 'rejected' && <h3 className="text-md text-semibold"> Rejected — {company}</h3>}
                <p className="text-gray text-xs"> {position} </p>
            </div>
        </LinkButton>
    )
}

function SimpleSkeletonLoader(){
    return (
        <div className="animate-pulse flex flex-col gap-y-3 w-full">
            <div className="h-15 bg-gray-200 rounded w-full"></div>
            <div className="h-15 bg-gray-200 rounded w-full"></div>
            <div className="h-15 bg-gray-200 rounded w-full"></div>
        </div>
    )
}