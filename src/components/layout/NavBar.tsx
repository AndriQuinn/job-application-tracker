
"use client"

import "@/app/globals.css"
// import { useState } from "react"
import LinkButton from "@/components/buttons/LinkButton"
import ButtonIcon from "@/components/buttons/ButtonIcon"
import Image from "next/image"

export default function Navbar() {

    return (
        <nav className="flex flex-row z-10 box-shadow-cyan-bottom bg-dark-black justify-between items-center px-5 md:px-16 py-4 custom-gray-border-bottom top-0 sticky w-full lg:grid-cols-3 md:gap-y-5">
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
        <LinkButton external="" icon={"/github.svg"} label={"GitHub"} arialLabel="github-link" className="text-white border-gray-transition py-2 px-4"/>
    )
}