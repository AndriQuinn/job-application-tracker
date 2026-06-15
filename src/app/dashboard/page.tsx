import "@/app/globals.css";
import LinkButton from "@/components/buttons/LinkButton";
import IconComponent from "@/components/IconComponent.";
import AppSideBar from "@/components/layout/AppSideBar";
import { LucideIcon } from "lucide-react";
import { Plus, Folder, Clock, Activity, Coffee } from "lucide-react";
import { getApplicationStats, getRecentApplicaiton } from "@/lib/dal";
import { auth } from "@/lib/auth";
import { robotoCondensed } from "@/fonts/Fonts";
import { StatusIndicatorComponent} from "@/components/Status";
import { StatusContent } from "@/components/Status";
import { UserStat, StatusType } from "@/types";

type MetricCardProps = {
    icon?: LucideIcon | string
    label: string
    value: number
    report: string
}

type DashBoardProps = {
    name: string
    userStat: UserStat
    userId: string
}

export default async function DashBoardPage() {

    const DefaultUserStat: UserStat = {
        applied: 0,
        interview: 0,
        offer: 0,
        rejected: 0,
        total: 0,
    }

    const session = await auth()
    const userStat = await getApplicationStats(session?.user.providerAccountId)
    

    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar  name={session!.user?.name} email={session!.user?.email} avatar_url={session!.user?.avatar_url}/>
            <DashBoardContent name={session!.user?.name} userStat={userStat} userId={session!.user.providerAccountId}/>
        </div>
    )
}

async function DashBoardContent({ name, userStat, userId} : DashBoardProps) {
    
    return (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8">
            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className={`text-black text-3xl font-semibold  ${robotoCondensed}`}> Dashboard</h1>
                    <h2 className="text-gray text-md"> Welcome back, <span className="capitalize"> {name} </span> </h2>
                </div>
                <LinkButton icon={Plus}label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>
            <MetricSection userStat={userStat}/>
            <div className="grid grid-cols-6 gap-x-5">
                <RecentActivitiesSection userId={userId}/>
                <PipelineSection userStat={userStat}/>
            </div>
        </main>
    )
}

async function MetricSection({userStat}: {userStat: UserStat}) {

    const totalApplied = userStat.applied + userStat.interview + userStat.rejected

    return (
        <section className="grid grid-cols-4 gap-x-5 ">
            <MetricCard icon={Folder} label="Total applied" value={totalApplied} report="3 this week"/>
            <MetricCard icon={Clock} label="Interviews" value={userStat.interview} report="3 this week"/>
            <MetricCard icon={Activity} label="Response rate" value={23} report="3 this week"/>
            <MetricCard icon={Coffee} label="Offers" value={userStat.offer} report="3 this week"/>
        </section>
    )
}

function MetricCard({ icon, label, value, report } : MetricCardProps) {
    return (
        <div className="flex flex-col items-start gap-y-2 bg-white p-5 rounded-xl border border-surface-border">
            <div className="flex flex-row text-gray items-center" >
                <IconComponent icon={icon} className="me-1" size={12}/>
                <h2 className={`text-xs ${robotoCondensed}`}> {label} </h2>
            </div>
            <h3 className="text-3xl font-semibold"> {(value) ? value : "-.-"} </h3>
            <h3 className="text-xs font-semibold opacity-0"> {report} </h3>
        </div>
    )
}

async function RecentActivitiesSection({userId}: {userId: string}) {

    const recentApplications = await getRecentApplicaiton(userId)

    return (
        <section className="flex flex-col col-span-4 bg-white border border-surface-border rounded-xl p-5">
            <header className="flex flex-row justify-between mb-4">
                <h2 className={`font-semibold ${robotoCondensed}`}> Recent acitivity </h2>
                <LinkButton label="View all" className="text-blue"/>
                
            </header>
            <div>
                {recentApplications.length > 0 && (
                    recentApplications.map((item, index) => (
                        <div key={index}>
                            <ActivityBar status={item.status} company={item.company}  position={item.position}/>
                            {index < recentApplications.length - 1  ? <div className="h-[1px] w-full bg-surface-border"></div> : ""}
                        </div>
                        
                    ))
                )}
            </div>
        </section>
    )
}

function ActivityBar({status, company, position}: {status: StatusType, company: string, position: string}) {
    return (
        <StatusContent status={status} company={company} position={position}/>
    )
}

function PipelineSection({userStat} : {userStat : UserStat }) {

    return (
        <section className="flex flex-col col-span-2 bg-white border border-surface-border rounded-xl p-5">
            <header className="flex flex-row justify-between mb-5">
                <h2 className="font-semibold"> Pipeline </h2>
                <LinkButton label="Open board" className="text-blue"/>
            </header>
            <div className="flex flex-col gap-y-5">
                <PipelineBar name="Applied" value={userStat.applied} status={"applied"}/>
                <PipelineBar name="Interview" value={userStat.interview} status={"interview"}/>
                <PipelineBar name="Offers" value={userStat.offer} status={"offer"}/>
                <PipelineBar name="Rejected" value={userStat.rejected} status={"rejected"}/>
            </div>
        </section>
    )
}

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
