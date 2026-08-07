

"use client"

import "@/app/globals.css";
import LinkButton from "../buttons/LinkButton";
import { LayoutGrid, ChartBarBig, PencilLine, Settings, BadgeQuestionMark } from "lucide-react";
import { usePathname } from "next/navigation"
import { robotoCondensed } from "@/fonts/Fonts";
import Image from "next/image";
import { useUser } from "@/context/AuthContext";
import IconComponent from "../IconComponent.";

export default function AppSideBar() {
    return(
        <aside className="flex flex-col justify-between px-5 py-10 bg-white col-span-1 max-h-screen">
            <div className="flex flex-col items-between bg-white col-span-1 gap-y-16">
                <Logo/>
                <Menu/>
            </div>
            <ProfileBar/>
        </aside>
    )
}

function Logo() {
    return (
        <div className="w-full">
            <h1 className={`text-xl font-bold text-center text-black ${robotoCondensed}`}> JobTrckr </h1>
        </div>
    )
}

function Menu() {

    const pathName = usePathname()

    return (
        <div className="flex flex-col items-start justify-center gap-y-10 w-full">
            <div className="flex flex-col gap-y-2 items-start w-full">
                <h2 className="text-gray text-xs font-semibold uppercase mb-2"> Menu </h2>
                <LinkButton label="Dashboard" href="/dashboard" icon={LayoutGrid} size={18} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/dashboard" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
                <LinkButton label="Application" href="/applications" icon={ChartBarBig} size={18} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName.startsWith("/applications")? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
                <LinkButton label="Cover Letters" href="/cover-letter" icon={PencilLine} size={18} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/cover-letter" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
            </div>
            <div className="flex flex-col gap-y-3 items-start w-full">
                <h2 className="text-gray text-xs uppercase mb-2"> Account </h2>
                <LinkButton label="Settings" href="/settings" icon={Settings} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/settings" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
            </div>
        </div>
    )
}

function ProfileBar() {

    const { user } = useUser()

    return (
        user ? 
            <div className="flex flex-row p-2 border border-surface-border rounded-xl">
                <div className="flex flex-col justify-center me-2   ">
                    {user?.avatar_url ?
                        <Image src={user!.avatar_url!} className="rounded-full" alt="profile picture" width={30} height={30}/>
                        :
                        <IconComponent icon={BadgeQuestionMark} size={30}/>
                    }
                </div>
                <div className={`flex flex-col items-start justify-start ${robotoCondensed}`}>
                    <h2 className="text-md font-semibold"> {user!.name}</h2>
                    <h3 className="text-xs text-gray"> {user!.email}</h3>
                </div>
            </div>
            :
            <SimpleSkeletonLoader/>
    )
}

function SimpleSkeletonLoader(){
    return (
        <div className="flex flex-row rounded-xl animate-pulse">
            <div className="h-10 bg-gray-200 rounded w-full"></div>
        </div>
    )
}
