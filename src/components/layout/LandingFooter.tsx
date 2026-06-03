import "@/app/globals.css";
import TextBox from "@/components/TextBox";
import Image from "next/image";

export default function LandingFooter() {
    return (
        <footer className="flex flex-col bg-dark-black justify-between items-center gap-y-5 p-5 border-top-color-gray md:flex-row md:px-16 md:py-8 md:gap-y-0">
            <Logo/>
            <Pages/>
                <TextBox text={"MIT Licensed"} className="text-xs text-gray transition hover:text-white"/>
        </footer>
    )
}

function Logo(){
    return (
        <div>
            <h1 className="font-semibold text-lg text-gradient-blue"> JobTrckr </h1>
        </div>
    )
}

function Pages() {
    return (
        <div className="flex flex-col justify-between text-center gap-x-10 gap-y-3 flex-col md:flex-row md:text-auto md:gap-y-0">
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs" href="https://github.com/AndriQuinn/ai-code-review-bot" target="_blank" > GitHub </a>
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs"> Privacy </a>
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs"> Terms </a>
        </div>
    )
}
