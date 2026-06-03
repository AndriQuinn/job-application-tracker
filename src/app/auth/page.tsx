import { LucideIcon } from "lucide-react";
import { robotoCondensed } from "@/fonts/Fonts";
import ButtonIcon from "@/components/buttons/ButtonIcon";

export default function AuthPage() {
    return (
        <main className="flex flex-col justify-center items-center text-center h-dvh gap-y-5">
            <Header/>
            <AuthForm/>
            <Footer/>
            
        </main>
    )
}

function Header() {
    return (
        <header className="">
            <h1 className={`text-white text-xl tracking-wider font-bold ${robotoCondensed}`}> JobTrackr </h1>
            <p className="text-gray text-xs md:text-md"> Track smarter. Land faster. </p>
        </header>
    )
}

function AuthForm() {
    return (
        <form className="flex flex-col justify-center rounded-xl border-gray gap-y-2 p-6">
            <label className="text-xs font-semibold text-gray"> Email </label>
            <input className="bg-white"/>
            <label className="text-xs font-semibold text-gray"> Password  </label>
            <input className="bg-white"/>
            <a className="text-xs font-semibold cursor-pointer text-cyan text-right"> Forgot password? </a>
            
        </form>
    )
}

function Footer() {
    return(
        <footer className="text-gray text-xs md:text-md"> 
            By continuing, you agree to our 
            <a className="text-cyan cursor-pointer">  Terms  </a> and 
            <a className="text-cyan cursor-pointer"> Privacy Policy </a> 
        </footer>
    )
}