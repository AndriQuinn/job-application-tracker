
'use client'

import "@/app/globals.css";
import { AppSideBar } from "@/components/layout";
import { robotoCondensed } from "@/fonts/Fonts";
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import { addNewApplication } from "@/lib/actions";
import { useForm, FormProvider, useFormContext, Controller } from "react-hook-form"
import { useRouter } from "next/navigation"
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";
import { ComboBox } from "@/components/ComboBox";
import { InputComponent } from "@/components/InputComponent";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationFormSchema, ApplicationFormType,defaultValues } from "@/lib/schemas/application"
import { toast } from "sonner"
import MobileNavbar from "@/components/layout/MobileNavbar";

export default function AddApplicationPage() {

    useEffect(() => {
        document.title = "Traba: New Application";
    }, []);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-6 bg-slate-50 min-h-screen overflow-hidden">
            <MobileNavbar/>
            <AppSideBar/>
            <AddApplicationSection/> 
        </div>  
    )
}

function AddApplicationSection() {

    const [idempotencyKey] = useState(() => crypto.randomUUID())
    
    const methods = useForm<ApplicationFormType>({ 
        resolver: zodResolver(applicationFormSchema),
        defaultValues 
    })
    
    const router = useRouter()
    const { formState: { isSubmitting } } = methods

    async function onSubmit(data: ApplicationFormType) {
        const result = await addNewApplication(idempotencyKey,data)
        if (!result.success) {
            toast.error("Sorry something went wrong!")
            return
        }
        
        if (result.type !== "DUPLICATE_REQUEST") {
            toast.success("Application addded!")
            router.push("/dashboard")
        }
    }

    return (
        <main className="flex flex-col col-span-1 px-3 py-12 gap-y-8 lg:h-screen lg:overflow-y-auto min-[400px]:px-10 min-[600px]:px-32 md:px-8 lg:col-span-5">
            <header className="flex flex-col gap-y-1">
                <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Add Application </h1>
                <h2 className="text-gray text-sm"> Track a new job you&apos;ve applied to or plan to apply for </h2>
            </header>
            
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5">
                        <JobInformationSection/>
                        <ApplicationStatusSection/>
                        <ContactNRecruiterSection/>
                        <NotesSection/>
                        <div className="flex flex-row w-full justify-between md:justify-end gap-x-4 lg:w-[50vw]">
                            <ButtonIcon 
                                labelOptions={{label: "Cancel"}}
                                buttonOptions={{
                                    defaultStyle: true,
                                    className:"bg-white rounded-lg border border-slate-200 py-2 px-4",  
                                    onClick: () => router.back(),
                                    arialLabel: "cancel"
                                }}
                                />
                            <button type="submit" className={`px-4 py-2 bg-gradient-blue text-white rounded-lg cursor-pointer ${isSubmitting ? "brightness-85":"brightness-100"}`} disabled={isSubmitting} aria-label="save application" >
                                {isSubmitting ? "Adding..." : "Save application"}
                            </button>
                        </div>
                    </form>
                </FormProvider>
            
        </main>
    )
}

// ========== Page Sections ==========

function JobInformationSection() {

    const { register, control } = useFormContext<ApplicationFormType>()
    const EMPLOYMENT_TYPE = ["Full-Time","Part-Time","Contract","Freelance","Internship",]
    
    return (
        <section className="flex flex-col bg-white w-full rounded-xl border border-slate-200 lg:w-[50vw]">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Job Information </h2>
            </header>
            <div className="bg-slate-200 h-[1px] w-full"></div>
            <div className="grid grid-cols-1 gap-4 py-4 px-5 md:grid-cols-2 lg:grid-cols-2">
                <InputComponent label="Company name" placeholder="eg.Stripe, Vercel, Linear" required className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("jobInformationForm.company")}/>
                <InputComponent label="Role / Job title" placeholder="eg.Senior Frontend Engineer" required className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("jobInformationForm.position")}/>
                <InputComponent label="Job posting URL" placeholder="https://jobs.company.com/..." className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("jobInformationForm.job_url")}/>
                <InputComponent label="Location" placeholder="eg.Remote, Manila, New York" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("jobInformationForm.location")}/>
                <InputComponent label="Salary range" placeholder="eg.$120-$150k" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("jobInformationForm.salary_range")}/>
                <Controller
                    name="jobInformationForm.employment_type"
                    control={control}
                    render={({ field }) => (
                        <ComboBox
                            label="Employment type"
                            options={EMPLOYMENT_TYPE}
                            value={field.value}
                            onChange={field.onChange}
                        />
                    )}
                />
            </div>
        </section>
    )
}

function ApplicationStatusSection() {

    const { register, control } = useFormContext<ApplicationFormType>()

    return (
        <section className="flex flex-col bg-white w-full rounded-xl border border-slate-200 lg:w-[50vw]">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Application status </h2>
            </header>
            <div className="bg-slate-200 h-[1px] w-full"></div>
            <div className="py-4 px-5">
                <h2>Where are you in the process?</h2>
                <Controller
                    name="applicationStatusForm.status"
                    control={control}
                    render={({ field }) => (
                        <div className="flex flex-col items-start gap-y-3 md:flex-row gap-x-4">
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("applied")} aria-label="applied"> 
                                <StatusBadge status="applied" active={field.value == "applied"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("interview")} aria-label="interview"> 
                                <StatusBadge status="interview" active={field.value == "interview"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("offer")} aria-label="offer"> 
                                <StatusIndicatorComponent status={"offer"}/>
                                <StatusBadge status="offer" active={field.value == "offer"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("rejected")} aria-label="rejected"> 
                                <StatusBadge status="rejected" active={field.value == "rejected"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                        </div>  
                    )}
                />
                <div className="grid grid-cols-1 gap-4 my-4 md:grid-cols-2">
                    <InputComponent label={'Date applied'} type="date" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("applicationStatusForm.date_applied")}/>
                    <InputComponent label={'Follow-up date'} type="date" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("applicationStatusForm.followup_date")}/>
                </div>
            </div>

        </section>
    )
}

function ContactNRecruiterSection() {

    const { register, control } = useFormContext<ApplicationFormType>()
    const JOB_SOURCE = ['LinkedIn', 'Company website', 'Referral', 'Job board', 'Github Jobs', 'Other']

    return (
        <section className="flex flex-col bg-white w-full rounded-xl border border-slate-200 lg:w-[50vw]">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Contact & Recruiter </h2>
            </header>
            <div className="bg-slate-200 h-[1px] w-full"></div>
            <div className="grid grid-cols-1 gap-4 py-4 px-5 md:grid-cols-2">
                
                <InputComponent label={'Recruiter / Contact name'} placeholder="eg.Jane Doe" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("recruiterContactForm.recruit_name")}/>
                <InputComponent label={'Contact email'} placeholder="recruiter@gmail.com" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("recruiterContactForm.recruit_email")}/>
                <Controller
                    name="recruiterContactForm.job_source"
                    control={control}
                    render={({ field }) => (
                        <ComboBox
                            label={'How did you find this role?'}
                            options={JOB_SOURCE}
                            value={field.value}
                            onChange={field.onChange}
                            className="bg-surface border border-slate-200"
                        />
                    )}
                />
                <InputComponent label={'Referral name'} placeholder="Who reffered you? (optional)" className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("recruiterContactForm.referral")}/>
            </div>

        </section>
    )
}

function NotesSection() {

    const { register } = useFormContext<ApplicationFormType>()

    return (
        <section className="flex flex-col bg-white w-full lg:w-[50vw] rounded-xl border border-slate-200">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Notes </h2>
            </header>
            <div className="bg-slate-200 h-[1px] w-full"></div>
            <div className="py-4 px-5">
                <InputComponent label={'Addtional notes'} placeholder="Interview notes, things to research, what excites you about this role..." className="bg-surface rounded-lg border border-slate-200 px-4 py-2" {...register("notes")}/>
            </div>
        </section>
    )
}
