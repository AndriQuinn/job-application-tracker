
"use client"

import "@/app/globals.css";
import { ButtonIcon } from "../buttons/ButtonIcon";
import { LayoutGrid, ChartBarBig, PencilLine, Settings, BadgeQuestionMark, Menu, Plus, X } from "lucide-react";
import { usePathname } from "next/navigation"
import IconComponent from "../IconComponent.";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MobileNavbar() {

    const [ isOpen, setOpen ] = useState(false)
    const pathName = usePathname()

    return(
        <>
            <MenuBar isOpen={isOpen} setOpen={setOpen}/>
            <aside className="flex flex-row justify-between p-4 items-center lg:hidden ">
                <ButtonIcon
                    buttonOptions={{
                        onClick: () => setOpen(true)
                        ,
                        arialLabel: "menu"
                    }}
                    iconOptions={{ icon: Menu, size: 25 }}
                />
                <Logo/>
                {pathName !== "/add-application" && <ButtonIcon 
                    buttonOptions={{
                        href: "/add-application", 
                        className: "px-4 py-2 text-white font-semibold rounded-lg bg-gradient-blue",
                        arialLabel: "go to add application"
                    }} 
                    iconOptions={{icon: Plus, size: 20, className:"text-whites"}} 
                />}
            </aside>
        </>
    )
}

function Logo() {
    return (
        <div className="flex flex-row justify-between gap-x-2 items-center">
            <IconComponent icon={"/paper-plane.svg"}/>
            <h1 className="font-bold text-lg text-black"> Traba </h1>
        </div>
    )
}

function MenuBar({isOpen, setOpen}: {isOpen: boolean, setOpen: React.Dispatch<React.SetStateAction<boolean>>}) {

    const pathName = usePathname()
    const router = useRouter()

    return (
        <div className={`flex flex-col items-start justify-start gap-y-10 absolute h-full  bg-white z-50 w-60 p-5 transition lg:hidden ${isOpen ? "translate-x-0": "-translate-x-full"}`}>
            <div className="flex flex-row justify-between w-full items-center">
                <ButtonIcon
                    buttonOptions={{onClick: () => setOpen(false)}}
                    iconOptions={{icon: X, size: 25}}
                />
                <Logo/>
            </div>
            
            <div className="flex flex-col gap-y-2 items-start w-full">
                <h2 className="text-gray text-xs font-semibold uppercase mb-2"> Menu </h2>
                <ButtonIcon 
                    buttonOptions={{
                        onClick: () => {
                            setOpen(false)
                            router.push("/dashboard")
                        }, 
                        className: `px-2 rounded-md py-1 text-md justify-start w-full ${ pathName === "/dashboard" ? "bg-active-nav text-blue": "text-gray transition hover:bg-slate-50 hover:text-black"}`,
                        defaultStyle: true,
                        arialLabel: "go to dashboard"
                    }}
                    labelOptions={{label: "Dashboard" }} 
                    iconOptions={{icon: LayoutGrid, size: 16}}    
                />
                <ButtonIcon 
                    buttonOptions={{
                        onClick: () => {
                            setOpen(false)
                            router.push("/applications")
                        },
                        className: `px-2 rounded-md py-1 text-md justify-start w-full ${ pathName.startsWith("/applications") ? "bg-active-nav text-blue": "text-gray transition hover:bg-slate-50 hover:text-black"}`,
                        defaultStyle: true,
                        arialLabel: "go to applications"
                    }}
                    labelOptions={{label: "Applications" }} 
                    iconOptions={{icon: ChartBarBig, size: 16}}    
                />
                <ButtonIcon 
                    buttonOptions={{
                        onClick: () => {
                            setOpen(false)
                            router.push("/cover-letter")
                        },
                        className: `px-2 rounded-md py-1 text-md justify-start w-full ${ pathName === "/cover-letter" ? "bg-active-nav text-blue": "text-gray transition hover:bg-slate-50 hover:text-black"}`,
                        defaultStyle: true,
                        arialLabel: "go to cover letter"
                    }}
                    labelOptions={{label: "Cover Letter" }} 
                    iconOptions={{icon: PencilLine, size: 16}}    
                />
            </div>
            <div className="flex flex-col gap-y-3 items-start w-full">
                <h2 className="text-gray text-xs uppercase mb-2"> Account </h2>
                <ButtonIcon 
                    buttonOptions={{
                        onClick: () => {
                            setOpen(false)
                            router.push("/settings")
                        },
                        className: `px-2 rounded-md py-1 text-md justify-start w-full ${ pathName === "/settings" ? "bg-active-nav text-blue": "text-gray transition hover:bg-slate-50 hover:text-black"}`,
                        defaultStyle: true,
                        arialLabel: "go to settings"
                    }}
                    labelOptions={{label: "Settings" }} 
                    iconOptions={{icon: Settings, size: 16}}    
                />
            </div>
        </div>
    )
}
