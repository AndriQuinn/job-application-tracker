import "@/app/globals.css"
import { ButtonIcon } from "../buttons/ButtonIcon"
import IconComponent from "../IconComponent."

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
        <div className="flex flex-row justify-between gap-x-2 items-center">
            <IconComponent icon={"/paper-plane.svg"}/>
            <h1 className="font-bold text-lg text-white"> Traba </h1>
        </div>
    )
}

function CTAButton() {
    return (
        <ButtonIcon buttonOptions={{external: "/hello",
            arialLabel:"github-link", className:"text-white rounded-lg py-2 px-4 border border-slate-200/20 transition hover:border-white"
        }} iconOptions={{icon: "/github.svg",alt: "github"}} labelOptions={{label: "GitHub"}}/>
    )
}
