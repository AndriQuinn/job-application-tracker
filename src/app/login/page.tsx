
"use client"

import { robotoCondensed } from "@/fonts/Fonts";
import { Provider } from "@supabase/supabase-js";
import { supabaseClient } from "@/lib/supabase/client";
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import IconComponent from "@/components/IconComponent.";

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
        <header className="flex flex-row justify-between gap-x-2 items-center">
            <IconComponent icon={"/paper-plane.svg"}/>
            <h1 className={`font-bold text-lg text-white ${robotoCondensed}`}> Traba </h1>
        </header>
    )
}

function AuthSection() {
    return (
            <div className="flex flex-col rounded-xl border border-slate-200/40 gap-y-10 p-8 bg-lightgray ">
                {/* <AuthMethod/> */}
                {/* <AuthForm/>                 */}
                <CTASection/>
            </div>
    )
}

// function AuthMethod() {
//     return (
//         <div className="flex flex-row p-[3px] w-full text-center bg-black rounded-sm">
//             <ButtonIcon 
//                 labelOptions={{label: "Sign in"}} 
//                 buttonOptions={{
//                     className:"flex-1 p-1 text-white font-bold bg-slate-200/10 rounded-sm", 
//                     defaultStyle: true, 
//                     arialLabel: "sign in"
//                 }}
//             />
//             <ButtonIcon 
//                 labelOptions={{label: "Sign up"}} 
//                 buttonOptions={{
//                     className:"flex-1 p-1 text-gray font-bold rounded-sm", 
//                     defaultStyle: true,
//                     arialLabel: "sign up"
//                 }}
//             />
//         </div>
//     )
// }

// function AuthForm() {
//     return (
//         <form className="flex flex-col justify-center gap-y-2">
//             <label className="text-xs font-semibold text-left text-gray"> Email </label>
//             <input className="bg-black border border-gray rounded-md text-xs text-white p-2 transition focus:border-cyan focus:outline-none w-60 mx-1 placeholder:text-gray" placeholder="you@gmail.com"/>
//             <label className="text-xs font-semibold text-left text-gray"> Password  </label>
//             <input className="bg-black border border-gray rounded-md text-xs text-white p-2 transition focus:border-cyan focus:outline-none w-60 mx-1 placeholder:text-gray" type="password"/>
//             <a className="text-xs font-semibold cursor-pointer text-cyan text-right"> Forgot password? </a>
//         </form>
//     )
// }

function CTASection() {

    async function handleSignIn(provider: Provider) {
        await supabaseClient.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo: 'https://traba-lac.vercel.app/login/callback',
                queryParams: {
                    access_type: 'offline',
                },
            }
        })
    }

    return(
        <div className="flex flex-col items-center gap-y-5 w-full">
            {/* nahh I cant even  */}
            {/* <ButtonIcon 
                labelOptions={{label:"Sign in", className: "font-semibold text-white"}} 
                buttonOptions={{className:"py-2 w-full rounded-lg bg-gradient-blue", defaultStyle: true, arialLabel: "sign in"}}
            />
            <div className="flex items-center gap-x-3 w-full ">
                <div className="flex-1 h-px border border-slate-200/20"></div>
                <span className="text-sm text-gray">or</span>
                <div className="flex-1 h-px border border-slate-200/20"></div>
            </div> */}
            <h2 className="text-white font-semibold"> Sign in with </h2>
            <ButtonIcon 
                labelOptions={{label:"Continue with Google"}} 
                buttonOptions={{
                    onClick: () => handleSignIn('google'), 
                    defaultStyle: true,
                    className: "px-8 py-3 bg-black border border-gray w-full rounded-lg text-white text-[14px]", 
                    arialLabel: "continue with google"
                }} 
                iconOptions={{icon:"/google.svg", alt:"github icon"}}
            />
            <ButtonIcon 
                labelOptions={{label:"Continue with GitHub"}}     
                buttonOptions={{
                    onClick: () => handleSignIn('github'), 
                    defaultStyle: true,
                    className:"px-8 py-3 bg-black border border-gray w-full rounded-lg text-white text-[14px]", 
                    arialLabel: "continue with github"
                }} 
                iconOptions={{icon: "/github.svg", alt:"github icon"}}
            />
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
