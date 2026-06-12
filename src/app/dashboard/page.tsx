import "@/app/globals.css";
import LinkButton from "@/components/buttons/LinkButton";
import IconComponent from "@/components/IconComponent.";
import AppSideBar from "@/components/layout/AppSideBar";
import { LucideIcon } from "lucide-react";
import { Plus, Folder, Clock, Activity, Coffee } from "lucide-react";
import { getUserInfo } from "@/lib/dal";
import { auth } from "@/lib/auth";

type MetricCardProps = {
    icon?: LucideIcon | string
    label: string
    value: string
    report: string
}

export default async function DashBoardPage() {

    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar  />
            <DashBoardContent/>
        </div>
    )
}

async function DashBoardContent() {

    const session = await auth()
    const user = await getUserInfo(session?.user.providerAccountId, session?.user.provider)
    const firstName = user.name.split(" ")[0]
    
    return (
        <main className="px-8 py-12 col-span-5 flex flex-col gap-y-8">
            <header className="flex flex-row justify-between items-center">
                <div className="flex flex-col gap-y-1">
                    <h1 className="text-black text-3xl font-bold"> Dashboard</h1>
                    <h2 className="text-gray text-md"> Welcome back, <span className="capitalize">{firstName} </span> </h2>
                </div>
                <LinkButton icon={Plus}label="Add application" className="px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue"/>
            </header>
            <MetricSection/>
            <div className="grid grid-cols-6 gap-x-5">
                <RecentActivitiesSection/>
                <PipelineSection/>
            </div>
        </main>
    )
}

function MetricSection() {
    return (
        <section className="grid grid-cols-4 gap-x-5 ">
            <MetricCard icon={Folder} label="Total applied" value="24" report="3 this week"/>
            <MetricCard icon={Clock} label="Interviews" value="24" report="3 this week"/>
            <MetricCard icon={Activity} label="Response rate" value="24" report="3 this week"/>
            <MetricCard icon={Coffee} label="Offers" value="24" report="3 this week"/>
        </section>
    )
}

function MetricCard({ icon, label, value, report } : MetricCardProps) {
    return (
        <div className="flex flex-col items-start gap-y-2 bg-white p-5 rounded-xl border border-surface-border">
            <div className="flex flex-row text-gray items-center" >
                <IconComponent icon={icon} className="me-1" size={12}/>
                <h2 className="text-xs"> {label} </h2>
            </div>
            <h3 className="text-3xl font-semibold"> {value} </h3>
            <h3 className="text-xs font-semibold"> {report} </h3>
        </div>
    )
}

function RecentActivitiesSection() {
    return (
        <section className="flex flex-col bg-white col-span-4 border border-surface-border h-50 rounded-xl p-5">
            <header className="flex flex-row justify-between">
                <h2 className="font-semibold"> Recent acitivity </h2>
                <LinkButton label="View all" className="text-blue"/>
            </header>
            <div>
                
            </div>
        </section>
    )
}

function PipelineSection() {
    return (
        <section className="flex flex-col bg-white col-span-2 border border-surface-border h-50 rounded-xl p-5">
            <header className="flex flex-row justify-between">
                <h2 className="font-semibold"> Pipeline </h2>
                <LinkButton label="Open board" className="text-blue"/>
            </header>
            <div>

            </div>
        </section>
    )
}
