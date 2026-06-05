
"use client"

import "@/app/globals.css";
import LinkButton from "../buttons/LinkButton";
import { LayoutGrid, ChartBarBig, PencilLine, Settings } from "lucide-react";
import { usePathname } from "next/navigation"

export default function AppSideBar() {
    return(
        <aside className="flex flex-col items-start p-8 bg-white col-span-1 gap-y-16">
            <Logo/>
            <Menu/>
        </aside>
    )
}

function Logo() {
    return (
        <div className="w-full">
            <h1 className="text-xl font-bold text-center text-gradient-blue"> JobTrckr </h1>
        </div>
    )
}

function Menu() {

    const pathName = usePathname()

    return (
        <div className="flex flex-col items-start justify-center gap-y-10 w-full">
            <div className="flex flex-col gap-y-3 items-start w-full">
                <h2 className="text-gray text-xs font-semibold uppercase"> Menu </h2>
                <LinkButton label="Dashboard" icon={LayoutGrid} className={`px-2 rounded-md py-1 text-xs justify-start w-full ${ pathName === "/dashboard" ? "bg-active-nav text-blue": "text-gray"}`}/>
                <LinkButton label="Application" icon={ChartBarBig} className={`px-2 rounded-md py-1 text-xs justify-start ${ pathName === "/appplication" ? "bg-active-nav text-blue": "text-gray"}`}/>
                <LinkButton label="Cover Letters" icon={PencilLine} className={`px-2 rounded-md py-1 text-xs justify-start ${ pathName === "/cover-letters" ? "bg-active-nav text-blue": "text-gray"}`}/>
            </div>
            <div className="flex flex-col gap-y-3 items-start">
                <h2 className="text-gray text-xs uppercase"> Account </h2>
                <LinkButton label="Settings" icon={Settings} className="px-2 text-gray text-xs"/>
            </div>
        </div>
    )
}
