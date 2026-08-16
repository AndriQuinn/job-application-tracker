
'use client'

import "@/app/globals.css";
import LinkButton from "@/components/buttons/LinkButton";
import AppSideBar from "@/components/layout/AppSideBar";
import { robotoCondensed } from "@/fonts/Fonts";
import { Zap } from "lucide-react";
import { useCoverLetter } from "@/context/LetterContext";
import { ComboBox } from "@/components/ComboBox";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { useUser } from "@/context/AuthContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, Controller } from "react-hook-form"
import { coverLetterFormType, coverLetterSchema, defaultValues } from "@/lib/schemas/coverLetter";
import { InputComponent } from "@/components/InputComponent";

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
    const methods = useForm<coverLetterFormType>({ 
        resolver: zodResolver(coverLetterSchema),
        defaultValues
    })

    const { register, control } = methods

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
        <div className="flex flex-col items-start col-span-2 gap-y-2 bg-white p-5 rounded-xl border border-surface-border h-fit">
            <h2 className={`font-semibold ${robotoCondensed}`}> Job Details </h2>
            
            <FormProvider {...methods}>
                <form className="flex flex-col gap-y-2 w-full">
                    <InputComponent label="Company" className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs" placeholder="eg. Google"  {...register("company")}/>
                    <InputComponent label="Role" className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs" placeholder="eg. Software Engineer" {...register("position")}/>
                    <InputComponent label="About you" className="w-full text-sm p-2 bg-surface rounded-lg border border-surface-border placeholder:text-xs" {...register("aboutUser")}/>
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
                    <ButtonIcon label="Generate cover letter" onClick={methods.handleSubmit(onSubmit)} icon={Zap} size={16}  className="text-center text-white font-semibold bg-gradient-blue p-3 w-full rounded-md"/>
                </form>
            </FormProvider>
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
