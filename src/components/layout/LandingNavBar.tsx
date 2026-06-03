
"use client"

import "@/app/globals.css"
import LinkButton from "@/components/buttons/LinkButton"

export default function LandingNavbar() {

    return (
        <nav className="flex flex-row z-10 box-shadow-cyan-bottom bg-transparent-black justify-between items-center px-5 py-4 border-b border-darkgray top-0 sticky w-full md:px-16">
            <Logo/>
            <CTAButton/>
        </nav>
    )
}

function Logo(){
    return (
        <div>
            <h1 className="font-bold text-lg text-gradient-blue"> JobTrckr </h1>
        </div>
    )
}

function CTAButton() {
    return (
        <LinkButton external="" icon={"/github.svg"} label={"GitHub"} arialLabel="github-link" className="text-white py-2 px-4 border border-darkgray transition hover:border-white"/>
    )
}
