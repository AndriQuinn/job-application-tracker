import "@/app/globals.css";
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
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import MobileNavbar from "@/components/layout/MobileNavbar";
import type { Metadata } from "next";

type MetricCardProps = {
    icon?: LucideIcon | string
    label: string
    value: string
    report?: number
}

type DashBoardProps = {
    name: string
    userStat: { allTime: UserStat, weekly: UserStat }
}

export const metadata: Metadata = {
    title: "Traba: Dashboard",
};

export default async function DashBoardPage() {

    const supabase = await createSupabaseServerClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    const userStat = await getApplicationStats()
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-6 bg-slate-50 min-h-screen">
            <MobileNavbar/>
            <AppSideBar/>
            <DashBoardContent name={(user!.user_metadata.full_name || user!.user_metadata.user_name) ?? "John Doe"} userStat={userStat}/>
        </div>
    )
}

function DashBoardContent({ name, userStat} : DashBoardProps) {
    
    return (
        <main className="flex flex-col px-3 py-12 gap-y-8 min-[400px]:px-10 min-[600px]:px-32 md:px-8 lg:col-span-5">

            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Dashboard</h1>
                    <h2 className="text-gray text-sm"> Welcome back, <span className="capitalize"> {name} </span> </h2>
                </div>
                <ButtonIcon 
                    buttonOptions={{
                        href: "/add-application", 
                        className: "px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue hidden lg:block",
                        arialLabel: "add application"
                    }} 
                    iconOptions={{icon: Plus, size: 20}} 
                    labelOptions={{label: "Add application"}}
                />
            </header>

            <MetricSection userStat={userStat}/>

            <div className="grid grid-cols-1 gap-2 lg:grid-cols-6 lg:gap-x-8">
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
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-x-5 ">
            <MetricCard icon={Folder} label="Total applied" value={totalApplied.toString()} report={weekly.total - allTime.offer}/>
            <MetricCard icon={Clock} label="Interviews" value={allTime.interview.toString()} report={weekly.interview}/>
            <MetricCard icon={Activity} label="Response rate" value={`${Number.isNaN(responseRate) ? "-_-" : responseRate.toString()} `}/>
            <MetricCard icon={Coffee} label="Offers" value={allTime.offer.toString()} report={weekly.offer}/>
        </section>
    )
}

function MetricCard({ icon, label, value, report = 0 } : MetricCardProps) {
    return (
        <div className="flex flex-col items-start gap-y-2 bg-white p-5 rounded-xl border border-slate-200">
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
        <section className="flex flex-col lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
            <header className="flex flex-row justify-between mb-4">
                <h2 className={`font-semibold ${robotoCondensed}`}> Recent acitivity </h2>
                <ButtonIcon labelOptions={{label: "View all"}} buttonOptions={{href: "/applications", className: "text-blue", arialLabel: "view all"}}/>
                
            </header>
            <Suspense fallback={<SimpleSkeletonLoader/>}>
            <div>
                {recentApplications.length > 0 ? (
                    recentApplications.map((item, index) => (
                        <div key={index}>
                            <StatusContent status={item.status!} company={item.company!} position={item.position!} applicationId={item.application_id!}/>
                            {index < recentApplications.length - 1  ? <div className="h-[1px] w-full bg-slate-200"></div> : ""}
                        </div>
                        
                    ))
                ) : (
                    <div className="flex flex-col justify-center items-center h-full gap-y-2 p-6">
                        <IconComponent icon={"/paper-plane.svg"} size={35}/>
                        <h2 className="text-xl font-semibold"> Your job search starts here </h2>
                        <p className="text-gray text-md text-center p-3 md:px-13 lg:px-26"> Add your first application and Traba will keep everything organized — from first apply to final offer. </p>
                        <ButtonIcon 
                            buttonOptions={{
                                href: "/add-application", 
                                className: "px-4 py-2 text-white text-xs font-semibold rounded-lg bg-gradient-blue",
                                arialLabel: "add application"
                            }} 
                            iconOptions={{icon: Plus, size: 20}} 
                            labelOptions={{label: "Add your first application"}}
                        />
                    </div>
                )}
            </div>
            </Suspense>
        </section>
    )
}

function PipelineSection({allTime} : { allTime: UserStat}) {

    return (
        <section className="flex flex-col lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
            <header className="flex flex-row justify-between mb-5">
                <h2 className="font-semibold"> Pipeline </h2>
                <ButtonIcon labelOptions={{label: "Open board", className: "text-blue"}}  buttonOptions={{href: "/applications", arialLabel: "open board"}}/>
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
        <div className="flex flex-row justify-between items-center px-5 py-3 bg-slate-100 rounded-xl">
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
        <ButtonIcon buttonOptions={{href: `/applications/${applicationId}`, className: "flex flex-row justify-start items-center p-3 gap-x-4 rounded-md", arialLabel: `application - ${company} - ${position}`}}>
            <StatusIndicatorComponent status={status}/>
            <div className="flex flex-col">
                {status === 'applied' && <h3 className="text-md text-semibold"> Applied — {company}</h3>}
                {status === 'interview' && <h3 className="text-md text-semibold"> Interview schedueled — {company}</h3>}
                {status === 'offer' && <h3 className="text-md text-semibold"> Offer received — {company}</h3>}
                {status === 'rejected' && <h3 className="text-md text-semibold"> Rejected — {company}</h3>}
                <p className="text-gray text-xs"> {position} </p>
            </div>
        </ButtonIcon>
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
