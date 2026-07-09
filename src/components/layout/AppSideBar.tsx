

"use client"

import "@/app/globals.css";
import LinkButton from "../buttons/LinkButton";
import { LayoutGrid, ChartBarBig, PencilLine, Settings } from "lucide-react";
import { usePathname } from "next/navigation"
import { robotoCondensed } from "@/fonts/Fonts";
import Image from "next/image";
import { ProfileBarProps } from "@/types";

export default function AppSideBar({ profile } : { profile: ProfileBarProps }) {
    return(
        <aside className="flex flex-col justify-between px-5 py-10 bg-white col-span-1 max-h-screen">
            <div className="flex flex-col items-between bg-white col-span-1 gap-y-16">
                <Logo/>
                <Menu/>
            </div>
            <ProfileBar profile={profile}/>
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
                <LinkButton label="Application" href="/applications" icon={ChartBarBig} size={18} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/applications" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
                <LinkButton label="Cover Letters" href="/cover-letter" icon={PencilLine} size={18} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/cover-letter" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
            </div>
            <div className="flex flex-col gap-y-3 items-start w-full">
                <h2 className="text-gray text-xs uppercase mb-2"> Account </h2>
                <LinkButton label="Settings" href="/settings" icon={Settings} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/settings" ? "bg-active-nav text-blue": "text-gray transition hover:bg-surface hover:text-black"}`}/>
            </div>
        </div>
    )
}

function ProfileBar({profile} : {profile: ProfileBarProps}) {
    return (
        <div className="flex flex-row p-2 border border-surface-border rounded-xl">
            <div className="flex flex-col justify-center me-2   ">
                <Image src={profile.avatar_url!} alt="profile picture" width={30} height={30}/>
            </div>
            <div className={`flex flex-col items-start justify-start ${robotoCondensed}`}>
                <h2 className="text-md font-semibold"> {profile.name}</h2>
                <h3 className="text-xs text-gray"> {profile.email}</h3>
            </div>
        </div>
    )
}
