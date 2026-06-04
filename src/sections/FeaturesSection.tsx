import "@/app/globals.css";
import { LucideIcon } from "lucide-react";
import { robotoCondensed } from "@/fonts/Fonts";
import { FEATURELIST } from "@/data/FeatureList";
import IconComponent from "@/components/IconComponent.";

type FeatureBoxProps = {
    icon: LucideIcon | string
    label: string
    text: string
    alt?: string
}

export default function FeaturesSection() {
    return (
        <section className="flex flex-col justify-center gap-y-10">         
            <Header/>
            <FeaturesList/>
        </section>
    )
}

function Header() {
    return (
        <header className="flex flex-col justify-center gap-y-4 text-center">
            <h1 className="uppercase text-xs font-semibold text-cyan tracking-widest"> Features </h1>
            <h1 className={` text-xl text-white font-medium tracking-wider md:text-5xl ${robotoCondensed.className} `}>Everything you need to stay organized</h1>
        </header>
    )
}

function FeaturesList() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 border border-darkgray rounded-xl overflow-hidden">
            {FEATURELIST.map((item,index) => (
                <FeatureBox icon={item.icon} label={item.title} text={item.description} key={index}/>
            ))}
        </div>
    )
}

function FeatureBox({ icon: Icon, label, text, alt }: FeatureBoxProps) {
    return (
        <div className="flex flex-col bg-black transition hover:bg-lightgray text-white p-6 border border-darkgray cyan-shadow gap-y-4"> 
            <div className="flex justify-center border-cyan items-center p-2 rounded-lg w-fit ">  
                <IconComponent icon={Icon} alt={alt} size={16}/>
            </div>
            <h2 className={`text-md text-left font-semibold ${robotoCondensed.className}`}> {label} </h2>
            <p className="text-xs text-gray leading-relaxed"> {text} </p>
        </div>
    )
}
