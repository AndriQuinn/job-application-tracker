
"use client"

import { robotoCondensed } from "@/fonts/Fonts";
import LinkButton from "@/components/buttons/LinkButton";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { signIn } from "next-auth/react"

export default function AuthPage() {
    return (
        <main className="flex flex-col justify-center items-center text-center h-dvh gap-y-5">
            <Header/>
            <AuthSection/>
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

function AuthSection() {
    return (
            <div className="flex flex-col rounded-xl border border-darkgray gap-y-10 p-8 bg-lightgray ">
                <AuthMethod/>
                <AuthForm/>                
                <CTASection/>
            </div>
    )
}

function AuthMethod() {
    return (
        <div className="flex flex-row p-[3px] w-full text-center bg-black rounded-sm">
            <LinkButton label="Sign in" className="flex-1 p-1 text-white font-bold bg-darkgray rounded-sm"/>
            <LinkButton label="Sign up" className="flex-1 p-1 text-gray font-bold rounded-sm"/>
        </div>
    )
}

function AuthForm() {
    return (
        <form className="flex flex-col justify-center gap-y-2">
            <label className="text-xs font-semibold text-left text-gray"> Email </label>
            <input className="bg-black border border-gray rounded-md text-xs text-white p-2 transition focus:border-cyan focus:outline-none w-60 mx-1 placeholder:text-gray" placeholder="you@gmail.com"/>
            <label className="text-xs font-semibold text-left text-gray"> Password  </label>
            <input className="bg-black border border-gray rounded-md text-xs text-white p-2 transition focus:border-cyan focus:outline-none w-60 mx-1 placeholder:text-gray" type="password"/>
            <a className="text-xs font-semibold cursor-pointer text-cyan text-right"> Forgot password? </a>
        </form>
    )
}

function CTASection() {
    
    // const loginWithGithub = () => {
    //     window.location.href = `https://github.com/login/oauth/authorize?client_id=${process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID}&scope=read:user,user:email`
    // }

    // const loginWithGoogle = () => {
    //     window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&redirect_uri=http://localhost:3000/auth/callback/google&response_type=code&scope=openid email profile`
    // }

    return(
        <div className="flex flex-col items-center gap-y-5 w-full">
            <LinkButton label="Sign in" className="font-semibold py-2 text-white w-full rounded-lg bg-gradient-blue"/>
            <div className="flex items-center gap-x-3 w-full ">
                <div className="flex-1 h-px border border-darkgray"></div>
                <span className="text-sm text-gray">or</span>
                <div className="flex-1 h-px border border-darkgray"></div>
            </div>
            <ButtonIcon label="Continue with Google" onClick={() => signIn("google", { callbackUrl: "/dashboard" })} className="font-semibild py-2 bg-darkgray border border-darkgray text-white w-full rounded-lg" icon={"/google.svg"}/>
            <ButtonIcon label="Continue with GitHub" onClick={() => signIn("github", { callbackUrl: "/dashboard" })} className="font-semibild py-2 bg-darkgray border border-darkgray text-white w-full rounded-lg" icon={"/github.svg"}/>
        </div>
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
