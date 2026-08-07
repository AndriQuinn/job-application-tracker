
'use client'

import "@/app/globals.css";
import { useState } from "react";
import LinkButton from "@/components/buttons/LinkButton";
import AppSideBar from "@/components/layout/AppSideBar";
import { robotoCondensed } from "@/fonts/Fonts";
import { Zap } from "lucide-react";
import { useCoverLetter } from "@/context/LetterContext";
import { ComboBox } from "@/components/ComboBox";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { useUser } from "@/context/AuthContext";

export default function CoverLetterPage() {
    
    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen">
            <AppSideBar/>    
            <CoverLetterContent/>
        </div>
    )
}

function CoverLetterContent() {
    return (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
            <header className="flex flex-col gap-y-1">
                <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Cover Letter </h1>
                <h2 className="text-gray text-sm"> Generate a tailored cover letter with AI  </h2>
            </header>
            <div className="grid grid-cols-6 gap-x-5">
                <JobDetailsSection/>
                <GeneratedCoverLetterSection/>
            </div>
        </main>
    )
}

// ========== Page Sections ==========

function JobDetailsSection() {


    const {user} = useUser()
    const TONE = ['Professional','Conversational', 'Concise']
    const [currentTone, setCurrentTone] = useState(TONE[0])
    const [form, setForm] = useState({
        company: "",
        role: "",
        bullet: "",
        tone: currentTone,
        fullName: user?.name ?? "John Doe"
    })

    function handleChange (e: React.ChangeEvent<HTMLInputElement>)  {    
        setForm(prev => ({
            ...prev,                    
            [e.target.name]: e.target.value 
        }))
    }

    const { setCoverLetter } = useCoverLetter()

    async function handleGenerate(e: React.MouseEvent) {
        setCoverLetter(<SimpleSkeletonLoader/>)
        e.preventDefault()
        const generate = await fetch("/api/gemini", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ information: form }) 
        })
        const coverLetter = await generate.json()
        setCoverLetter(coverLetter.content)
    }

    return (
        <div className="flex flex-col items-start col-span-2 gap-y-2 bg-white p-5 rounded-xl border border-surface-border h-fit">
            <h2 className={`font-semibold ${robotoCondensed}`}> Job Details </h2>
            <form className="flex flex-col gap-y-2 w-full">
                <label className="text-xs"> Company </label>
                <input type="text" name="company" value={form.company} onChange={handleChange} className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs" placeholder="eg. Google"/>
                <label className="text-xs"> Role </label>
                <input type="text" name="role" value={form.role} onChange={handleChange} className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs" placeholder="eg. Software Engineer"/>
                <label className="text-xs"> About you </label>
                <input type="text" name="bullet" value={form.bullet} onChange={handleChange} className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs"/>
                <p className="text-gray text-[10px]"> One bullet per line. Be specific.</p>
                <ComboBox options={TONE} onChange={setCurrentTone} value={currentTone} label="Tone" className="w-full"/>
                <ButtonIcon label="Generate cover letter" onClick={handleGenerate} icon={Zap} size={16}  className="text-center text-white font-semibold bg-gradient-blue p-3 w-full rounded-md"/>
            </form>
        </div>
    )
}

function GeneratedCoverLetterSection() {

    const { coverLetter } = useCoverLetter()

    return (
        <div className="flex flex-col items-start col-span-4 gap-y-5 bg-white p-5 rounded-xl border border-surface-border ">
            <div className="flex flex-row justify-between w-full">
                <h2 className="text-md font-semibold"> Generated cover letter </h2>
                <div className="flex flex-row gap-x-2" >
                    <LinkButton label="Copy" className="px-2 py-1 rounded-md border border-black/5 bg-surface2 text-black/70"/>
                    <LinkButton label="Download" className="px-2 py-1 rounded-md border border-black/5 bg-surface2 text-black/70"/>
                </div>
            </div>
            <div className="bg-black/10 h-[1px] w-full"></div>
            <div className="prose max-w-none overflow-hidden w-full">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {coverLetter}
                </pre>
            </div>
        </div>
    )
}

// ========== Page Components ==========

function SimpleSkeletonLoader(){
    return (
        <div className="animate-pulse flex flex-col gap-y-3 w-full">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
    )
}
