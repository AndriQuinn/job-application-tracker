
'use client'

import "@/app/globals.css";
import AppSideBar from "@/components/layout/AppSideBar";
import { robotoCondensed } from "@/fonts/Fonts";
import { Zap } from "lucide-react";
import { useCoverLetter } from "@/context/LetterContext";
import { ComboBox } from "@/components/ComboBox";
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import { useUser } from "@/context/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, Controller } from "react-hook-form"
import { coverLetterFormType, coverLetterSchema, defaultValues } from "@/lib/schemas/coverLetter";
import { InputComponent } from "@/components/InputComponent";
import { toast } from "sonner"
import MobileNavbar from "@/components/layout/MobileNavbar";
import { useEffect } from "react";

export default function CoverLetterPage() {

    useEffect(() => {
        document.title = "Traba: Cover Letter";
    }, []);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-6 bg-slate-50 min-h-screen">
            <MobileNavbar/>
            <AppSideBar/>    
            <CoverLetterContent/>
        </div>
    )
}

function CoverLetterContent() {
    return (
        <main className="flex flex-col px-3 py-12 gap-y-8 h-screen overflow-y-auto min-[400px]:px-10 min-[600px]:px-32 md:px-8 lg:col-span-5">
            <header className="flex flex-col gap-y-1">
                <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Cover Letter </h1>
                <h2 className="text-gray text-sm"> Generate a tailored cover letter with AI  </h2>
            </header>
            <div className="grid grid-cols-1 gap-y-5 lg:gap-y-0 lg:gap-x-5 lg:col-span-4 lg:grid-cols-6">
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
    const methods = useForm<coverLetterFormType>({ 
        resolver: zodResolver(coverLetterSchema),
        defaultValues
    })

    const { register, control, formState: { isSubmitting } } = methods

    const { setCoverLetter } = useCoverLetter()

    async function onSubmit(data: coverLetterFormType) {
        console.log("Send this: ",data)
        setCoverLetter(<SimpleSkeletonLoader/>)
        const generate = await fetch("/api/gemini", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ data,fullName: user?.name ?? "John Doe" }) 
        })

        const coverLetter = await generate.json()
        console.log("Result generated: ", coverLetter)

        if(!coverLetter.ok) { 
            setCoverLetter(<p> Gemini Unavailable </p>)
            return
        }

        if (coverLetter.message != "RATELIMIT_EXCEED") {
            setCoverLetter(coverLetter.content)
            return
        }
        
        setCoverLetter(<p>Slow down gee</p>)
    }

    return (
        <div className="flex flex-col items-start col-span-2 gap-y-2 bg-white p-5 rounded-xl border border-slate-200 h-fit">
            <h2 className={`font-semibold ${robotoCondensed}`}> Job Details </h2>
            
            <FormProvider {...methods}>
                <form className="flex flex-col gap-y-2 w-full">
                    <InputComponent label="Company" className="w-full text-sm p-2 bg-surface rounded-lg border border-slate-200 placeholder:text-xs" placeholder="eg. Google"  {...register("company")}/>
                    <InputComponent label="Role" className="w-full text-sm p-2 bg-surface rounded-lg border border-slate-200 placeholder:text-xs" placeholder="eg. Software Engineer" {...register("position")}/>
                    <InputComponent label="About you" className="w-full text-sm p-2 bg-surface rounded-lg border border-slate-200 placeholder:text-xs" {...register("aboutUser")}/>
                    <p className="text-gray text-[10px]"> One bullet per line. Be specific.</p>
                    <Controller
                        name="tone"
                        control={control}
                        render={({ field }) => (
                            <ComboBox
                                label="Tone"
                                options={TONE}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                    <ButtonIcon 
                        labelOptions={{label: `${isSubmitting ? "Generating..." : "Generate cover letter"}`, className: "text-white font-semibold"}} 
                        buttonOptions={{
                            onClick: methods.handleSubmit(onSubmit),
                            className: `text-center transition p-3 bg-gradient-blue w-full rounded-md cursor-pointer ${isSubmitting ? "brightness-85":"brightness-100"}`,
                            disabled: isSubmitting,
                            arialLabel: "Generate cover letter"
                        }} 
                        iconOptions={{icon: Zap, size: 16, className: "text-white me-2"}}  
                    />
                </form>
            </FormProvider>
        </div>
    )
}

function GeneratedCoverLetterSection() {

    const { coverLetter } = useCoverLetter()
    
    async function handleCopy(text: string) {
        try {
            await navigator.clipboard.writeText(text)
            toast.success("Copied to clipboard", {
                style: {
                    background: "#fff",
                    color: "#000"
                }
            })
        } catch (err) {
            console.log("Failed to copy:", err)
        }
    }

    async function downloadCoverLetter() {
        
        const text = coverLetter?.toString() ?? ""
        console.log("Send this", text)
        try {

            const response = await fetch("/api/download-cover-letter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text })
            })

            if (!response.ok) toast.error("Sorry document downloading is currently unavailable")

            const blob = await response.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = "cover-letter.docx"
            a.click()
            URL.revokeObjectURL(url)

        } catch(err) {
            console.log(err)
            toast.error("Sorry document downloading is currently unavailable")
        }
    }

    return (
        <div className="flex flex-col items-start col-span-4 gap-y-5 bg-white p-5 rounded-xl border border-slate-200 ">
            <div className="flex flex-row justify-between w-full">
                <h2 className="text-md font-semibold"> Generated cover letter </h2>
                <div className="flex flex-row gap-x-2" >
                    <ButtonIcon 
                        labelOptions={{label: "Copy", className: "text-black/70"}} 
                        buttonOptions={{
                            onClick: () => handleCopy(coverLetter?.toString() ?? ""),
                            className: "px-2 py-1 cursor-pointer rounded-md border border-black/5 bg-slate-100",
                            arialLabel: "Copy"
                        }}
                    />
                    <ButtonIcon 
                        labelOptions={{label: "Download", className: "text-black/70"}} 
                        buttonOptions={{
                            onClick: () => downloadCoverLetter(),
                            className: "px-2 py-1 rounded-md border border-black/5 bg-slate-100 cursor-pointer",
                            arialLabel: "Download"
                        }}
                    />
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
