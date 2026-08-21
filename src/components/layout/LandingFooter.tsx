import "@/app/globals.css";

import IconComponent from "../IconComponent.";

export default function LandingFooter() {
    return (
        <footer className="flex flex-col bg-dark-black justify-between items-center gap-y-5 p-5 border-top-color-gray md:flex-row md:px-16 md:py-8 md:gap-y-0">
            <Logo/>
            <Pages/>
            <p className="text-xs text-gray transition hover:text-white"> MIT Licensed</p>
        </footer>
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

function Pages() {
    return (
        <div className="flex flex-col justify-between text-center gap-x-10 gap-y-3 flex-col md:flex-row md:text-auto md:gap-y-0">
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs" href="https://github.com/AndriQuinn/ai-code-review-bot" target="_blank" > GitHub </a>
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs"> Privacy </a>
            <a className="text-sm cursor-pointer text-gray transition hover:text-white text-xs"> Terms </a>
        </div>
    )
}
