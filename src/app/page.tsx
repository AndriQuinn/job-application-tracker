import LinkButton from "@/components/buttons/LinkButton";
import IconComponent from "@/components/IconComponent.";
import { LogIn, MoveRight, Dot, Link } from "lucide-react";
import FeaturesSection from "@/sections/FeaturesSection";
import { robotoCondensed } from "@/fonts/Fonts";

export default function Home() {
  return (
    <main className="flex flex-col my-15 p-2 gap-y-16 bg-black md:gap-y-50 md:py-16 md:px-60">
      <Hero/>
      <FeaturesSection/>
      <CTASection/>
    </main>
    
  );
}

function Hero() {
  return (
    <main className="flex flex-col justify-center items-center gap-y-12">
      <span className="uppercase font-semibold px-3 py-1 border-blue text-xs text-cyan border-cyan rounded-full w-fit items-center justify-center flex flex-row">                
          <IconComponent icon={Dot}/>
          Free · Open Source · No data stored
        </span>
      <header className="flex flex-col gap-y-12 items-center">
        <h1 className={`text-white text-3xl font-bold text-center tracking-wider lg:text-8xl ${robotoCondensed}`}> Track every job. <br/> Land the <span className="text-gradient-blue"> right </span> one. </h1>
        <p className="text-gray text-md leading-relaxed text-center px-5 md:px-60 md:text-lg"> A minimal job application tracker with AI-powered cover letters, follow-up reminders, and a Kanban board that keeps everything in one place. </p>
        <CTAButtons/>
      </header>
    </main>
  )
}

function CTAButtons({className}: {className?: string}) {
    return (
        <div className={`flex flex-col w-full items-center justify-center gap-y-3 md:w-auto md:flex-row md:justify-between md:gap-x-3 md:gap-y-0 ${className}`}>
            <LinkButton
                icon={LogIn}
                label="Get started free "
                arialLabel="get started free"
                className="bg-gradient-blue text-white py-3 px-5 shadow-1xl transition cyan-shadow font-semibold hover:-translate-y-1 md:py-3 md:px-6 "
            />
            <LinkButton
                label="View demo"
                arialLabel="view demo"
                className="border-color-gray border-gray-transition py-3 px-5 text-white md:py-3 md:px-5"
                endIcon={MoveRight}
            />
        </div>
    )
}

function CTASection() {
  return (
    <section className="flex flex-col justify-center items-center">
      <header className="flex flex-col gap-y-5 items-center">
        <h1 className={`text-xl text-white font-medium tracking-wider md:text-5xl ${robotoCondensed.className} `}> Start tracking today </h1>
        <p className="text-gray text-lg leading-relaxed text-center md:px-60"> Free forever. No credit card. Built in the open. </p>
        <LinkButton
                label="Create free account"
                arialLabel="create free account"
                className="bg-gradient-blue text-white py-3 px-5 shadow-1xl transition cyan-shadow font-semibold hover:-translate-y-1 md:py-3 md:px-6 "
            />
      </header>
    </section>    
  )
}
