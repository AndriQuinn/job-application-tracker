import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import IconComponent from "@/components/IconComponent.";
import { LogIn, Dot } from "lucide-react";
import { robotoCondensed } from "@/fonts/Fonts";
import { LandingFooter, LandingNavBar } from "@/components/layout"
import { LucideIcon } from "lucide-react";
import { FEATURELIST } from "@/data/FeatureList";

type FeatureBoxProps = {
    icon: LucideIcon | string
    label: string
    text: string
    alt?: string
}

export default function Home() {
    return (
        <main>
            <LandingNavBar/>
            <div className="flex flex-col my-15 p-2 gap-y-25 bg-black md:gap-y-50 lg:px-16 lg:py-16 xl:px-60">
                <Hero/>
                <FeaturesSection/>
                <CTASection/>
            </div>
            <LandingFooter/>
        </main>
    );
}

function Hero() {
    return (
        <main className="flex flex-col justify-center items-center gap-y-12 ">
              <span className="flex flex-row items-center justify-center px-3 py-1 text-xs text-cyan uppercase font-semibold border border-cyan rounded-full w-fit">                
                    <IconComponent icon={Dot}/>
                    Free · Open Source 
                </span>
              <header className="flex flex-col items-center gap-y-12 ">
                  <h1 className={`text-white text-4xl font-bold text-center tracking-wider md:text-6xl lg:text-8xl ${robotoCondensed}`}> Track every job. <br/> Land the <span className="text-gradient-blue"> right </span> one. </h1>
                  <p className="text-gray text-xs leading-relaxed text-center px-5 md:px-35 lg:px-60 md:text-lg"> A minimal job application tracker with AI-powered cover letters, follow-up reminders, and a Kanban board that keeps everything in one place. </p>
                  <CTAButtons/>
              </header>
        </main>
    )
}

function CTAButtons({className}: {className?: string}) {
    return (
        <div className={`flex flex-col w-full items-center justify-center gap-y-3 md:w-auto md:flex-row md:justify-between md:gap-x-3 md:gap-y-0 ${className}`}>
            <ButtonIcon
                iconOptions={{icon: LogIn, size: 20}}
                labelOptions={{label:"Get started free"}}
                buttonOptions={{
                    arialLabel:"get started free",
                    defaultStyle: true,
                    className:"bg-gradient-blue text-white py-3 px-5 shadow-1xl rounded-lg transition cyan-shadow hover:-translate-y-1 md:py-3 md:px-6",
                    href:"/login"
                }}
            />
        </div>
    )
}

function FeaturesSection() {
    return (
        <section className="flex flex-col md:px-5 justify-center gap-y-10">         
            <header className="flex flex-col justify-center gap-y-4 text-center">
                <h1 className="uppercase text-xs font-semibold text-cyan tracking-widest"> Features </h1>
                <h1 className={` text-xl text-white font-medium tracking-wider md:text-5xl ${robotoCondensed.className} `}>Everything you need to stay organized</h1>
            </header>
            <FeaturesList/>
        </section>
    )
}

function FeaturesList() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border border-slate-200/20 rounded-xl overflow-hidden">
            {FEATURELIST.map((item,index) => (
                <FeatureBox icon={item.icon} label={item.title} text={item.description} key={index}/>
            ))}
        </div>
    )
}

function FeatureBox({ icon: Icon, label, text, alt }: FeatureBoxProps) {
    return (
        <div className="flex flex-col bg-black transition hover:bg-gray-900 text-white p-6 border border-slate-200/20 cyan-shadow gap-y-4"> 
            <div className="flex justify-center border-cyan items-center p-2 rounded-lg w-fit ">  
                <IconComponent icon={Icon} alt={alt} size={16}/>
            </div>
            <h2 className={`text-md text-left font-semibold ${robotoCondensed.className}`}> {label} </h2>
            <p className="text-xs text-gray leading-relaxed"> {text} </p>
        </div>
    )
}


function CTASection() {
    return (
        <section className="flex flex-col justify-center items-center">
            <header className="flex flex-col gap-y-5 items-center">
                <h1 className={`text-xl text-white font-medium tracking-wider md:text-5xl ${robotoCondensed.className} `}> Start tracking today </h1>
                <p className="text-gray text-lg leading-relaxed text-center md:px-60"> Free forever. No credit card. Built in the open. </p>
                <ButtonIcon                  
                    labelOptions={{label:"Create free account"}}
                    buttonOptions={{
                        arialLabel:"create free account",
                        href:"/login",
                        defaultStyle: true,
                        className:"bg-gradient-blue text-white py-3 px-5 shadow-1xl transition rounded-lg cyan-shadow hover:-translate-y-1 md:py-3 md:px-6 "
                    }}
                />
            </header>
        </section>    
    )
}
