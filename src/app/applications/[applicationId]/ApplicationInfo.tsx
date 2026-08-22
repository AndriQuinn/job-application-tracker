
'use client'

import { AppSideBar } from "@/components/layout";
import { robotoCondensed } from "@/fonts/Fonts";
import { PencilLine, Check, Zap, MoveLeft } from "lucide-react";
import { StatusBadge } from "@/components/Status";
import { deleteApplication } from "@/lib/actions";
import { useRouter } from "next/navigation"
import Modal from "@/components/Modal";
import { useModal } from "@/context/ModalContext";
import { ButtonIcon } from "@/components/buttons/ButtonIcon";
import { useForm, FormProvider, useFormContext, Controller } from "react-hook-form"
import { InputComponent } from "@/components/InputComponent";
import { updateApplication } from "@/lib/actions";
import { Application } from "@/types";
import { formatDateStamp } from "@/lib/utils/formatDate";
import { getInitials } from "@/lib/utils/formatString";
import { PopUpDeleteModal } from "@/components/PopUpDeleteModal";
import { useState } from "react";
import {toast} from "sonner"
import MobileNavbar from "@/components/layout/MobileNavbar";

export type DetailItem = {
    label: string | null | undefined, 
    value: string | null | undefined,
    keyProperty?: keyof Application
}

export function ApplicationInfo({application} : {application: Application}) {
    return (
        <>
            <Modal/>
            <div className="grid grid-cols-1 lg:grid-cols-6 bg-slate-50 min-h-screen">
                <MobileNavbar/>
                <AppSideBar/>
                <ApplicationInfoSection application={application}/>
            </div>   
        </>
    )
}

function ApplicationInfoSection({application} : {application: Application}) {

    const [idempotencyKey] = useState(() => crypto.randomUUID())

    const dateAdded = new Date(application!.date_added as string).toString().split(' ')

    const methods = useForm<Application >({
        defaultValues: {
            company: application?.company || "N/A",
            position: application?.position || "N/A",
            info: application?.info || "N/A",
            status: application?.status,
            job_url: application?.job_url || "N/A",
            salary_range: application?.salary_range || "N/A",
            employment_type: application?.employment_type,
            date_applied: formatDateStamp(application?.date_applied) || "N/A",
            followup_date: formatDateStamp(application?.followup_date) || "N/A",
            recruit_name: application?.recruit_name || "N/A",
            recruit_email: application?.recruit_email || "N/A",
            referral: application?.referral || "N/A",
            job_source: application?.job_source || "N/A",
            location: application?.location || "N/A" 
        }
    })

    const { formState: { dirtyFields, isSubmitting } } = methods
    const router = useRouter()

    async function onSubmit(formData: Application)  {

        // only pick dirty fields
        const changes = Object.keys(dirtyFields).reduce((acc, key) => {
            const typedKey = key as keyof Application  // ✅ cast key once
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            acc[typedKey] = formData[typedKey] as any  // cast as any as typescript dont know if the key to value actually matches
            return acc
        }, {} as Partial<Application>)
        
        const result = await updateApplication(idempotencyKey,application!.application_id, changes)
        if (!result.success) {
            toast.error("Sorry something went wrong!")
            return
        }

        if (result.type !== "DUPLICATE_REQUEST") {
            toast.success("Changes saved!")
            router.replace("/applications")
        }
    }

    return (
        <main className="flex flex-col col-span-1 px-3 py-12 gap-y-5 h-screen overflow-y-auto min-[400px]:px-10 min-[600px]:px-32 md:px-8 lg:col-span-5">

            <header className="flex flex-col justify-between items-start items-start gap-y-5 md:flex-row lg:items-center lg:w-[60vw]">
                <div className="flex flex-col gap-y-1 items-start">
                    <div className="flex flex-row gap-x-2">
                        <ButtonIcon 
                            buttonOptions={{href: "/applications", arialLabel: "applications"}} 
                            iconOptions={{icon: MoveLeft}} 
                            labelOptions={{label: "Applications", className:"text-gray"}} 
                        /> 
                        <p> {`/ ${application.company}`} </p>
                    </div>
                    <h1 className={`text-black text-2xl font-bold  ${robotoCondensed}`}> {application!.position} </h1> 
                    <h2 className="text-gray text-md capitalize"> {`${application!.status} ${dateAdded[1]} ${dateAdded[2]} ${dateAdded[3]}`} </h2>
                </div>
                <div className="flex flex-row gap-x-2">
                    <ButtonIcon 
                        buttonOptions={{
                            href: "/cover-letter",
                            className: "px-4 py-2 flex flex-col bg-white rounded-lg border border-slate-200 hidden lg:block", 
                            arialLabel: "cover letter"
                        }} 
                        iconOptions={{icon:PencilLine}} 
                        labelOptions={{label: "Generate cover letter"}} 
                        />
                    <ButtonIcon 
                        buttonOptions={{
                            onClick: methods.handleSubmit(onSubmit),
                            disabled:!methods.formState.isDirty || isSubmitting,
                            className: `px-4 py-2 cursor-pointer transition ${Object.keys(dirtyFields).length > 0 ? "text-white font-semibold rounded-lg bg-gradient-blue" : "bg-gray/10 border border-gray/20 text-gray rounded-lg"}`,
                            arialLabel: "save changes"
                        }}  
                        iconOptions={{icon: Check}} 
                        labelOptions={{label: `${isSubmitting ? "Saving..." : "Save changes"}`, className: `transition ${Object.keys(dirtyFields).length > 0 ? "text-white font-semibold" : "text-gray"}`}} 
                    />
                </div>
            </header>

            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5 lg:w-[60vw]" >
                    <TopBannerInfo application={application}/>
                    <div className="grid grid-cols-1 bg-surface gap-5 md:grid-cols-2 lg:grid-cols-10">
                        <div className="flex flex-col cols-span-1 gap-y-5 order-2 md:order-1 lg:col-span-6">
                            <JobDetailsSection/>
                            <ContactSection/>
                            <NotesSection/>
                            <RemoveApplicationSection applicationId={application!.application_id} company={application!.company} position={application!.position}/>
                        </div>
                        <div className="flex flex-col gap-y-5 order-1 md:order-2 lg:col-span-4">
                            <DatesSection/>
                            <GenerateCoverLetterSection/>
                        </div>
                    </div>
                </form>
            </FormProvider>
            
        </main>
    )
}

// ========== Page Sections ==========

function TopBannerInfo({application} : {application: Application}) {

    const { control } = useFormContext<Application>()

    return (
        <section className="flex flex-col justify-between bg-white border border-slate-200 p-4 rounded-xl w-full gap-y-2 md:flex-row md:p-8 lg:w-[60vw]">

            <div className="flex flex-row gap-x-2 justify-start items-center">
                <div className="bg-gray/8 border border-gray/40 rounded-xl p-4">
                    <p className="text-xl font-semibold"> {getInitials(application!.company)}</p>
                </div>
                <div className="flex flex-col "> 
                    <h2 className="text-xl font-semibold capitalize"> {application!.company} </h2>
                    <h2 className="text-black text-sm capitalize"> {application!.position} </h2>
                    <p className="text-gray text-xs"> {`${application?.location || 'N/A'}  ·  ${application?.salary_range || 'N/A'}  ·  ${application?.employment_type || 'N/A'}`}</p>
                </div>
            </div>

            <div className="flex flex-col gap-y-2 items-end">
                <h3 className="text-xs font-bold text-gray uppercase"> Status</h3>
                <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                        <div className="flex flex-row gap-x-2 lg:gap-x-4">
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("applied")}> 
                                <StatusBadge status="applied" active={field.value == "applied"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("interview")}> 
                                <StatusBadge status="interview" active={field.value == "interview"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("offer")}> 
                                <StatusBadge status="offer" active={field.value == "offer"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("rejected")}> 
                                <StatusBadge status="rejected" active={field.value == "rejected"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                        </div>  
                    )}
                />
            </div>

        </section>
    )
}

function JobDetailsSection() {

    const { register, watch } = useFormContext<Application>()

    const jobDetails: DetailItem[] = [
        { label: "Company", value: watch("company"), keyProperty: "company"},
        { label: "Role", value: watch("position"), keyProperty: "position"},
        { label: "Location", value: watch("location"), keyProperty: "location"},
        { label: "Salary Range", value: watch("salary_range"), keyProperty: "salary_range"},
        { label: "Employment Type", value: watch("employment_type"), keyProperty: "employment_type"},
        { label: "Found Via", value: watch("job_source"), keyProperty: "job_source"},
    ]

    return (
        <section className="w-full bg-white border border-slate-200 p-5 rounded-xl ">
            <h2 className="text-gray text-md uppercase font-semibold tracking-wider"> Job Details </h2>
            <div className="h-[1px] bg-black/10 w-full my-2"></div>
            <div className="grid grid-cols-2 gap-10 my-5">
                {jobDetails.map((item,index) => (
                    <InputComponent label={item.label as string} key={index} className="focus:outline-none" {...register(item.keyProperty!)}/>
                ))}
            </div>
        </section>    
    )
}

function ContactSection() {

    const { register, watch } = useFormContext<Application>()

    const recruiterDetails: DetailItem[] = [
        { label: "Recruiter Name", value: watch("recruit_name"), keyProperty: "recruit_name" },
        { label: "Contact Email", value: watch("recruit_email"), keyProperty: "recruit_email" },
        { label: "Referral", value: watch("referral"), keyProperty: "referral" },
    ]
    
    return (
        <section className="w-full bg-white border border-slate-200 p-5 rounded-xl">
            <h2 className="text-gray text-md uppercase font-semibold tracking-wider"> Contact & Recruiter </h2>
            <div className="h-[1px] bg-black/10 w-full my-2"></div>
            <div className="grid grid-cols-2 gap-10 my-5">
                {recruiterDetails.map((item,index) => (
                    <InputComponent label={item.label as string} key={index} className="focus:outline-none" {...register(item.keyProperty!)}/>
                ))}
            </div>
        </section>    
    )
}

function NotesSection() {

    const { register } = useFormContext<Application>()

    return (
        <section className="w-full bg-white border border-slate-200 p-5 rounded-xl">
            <h2 className="text-gray text-md uppercase font-semibold tracking-wider"> Notes </h2>
            <div className="h-[1px] bg-black/10 w-full my-2"></div>
            <InputComponent  className="focus:outline-none" {...register("info")}/>
        </section>    
    )
}

function RemoveApplicationSection({applicationId, company, position}: {applicationId: string, company: string | null, position: string | null}) {

    const router = useRouter()
    const { setOpen, setContent } = useModal()

    async function deleteApplicationTrigger() {
        const result = await deleteApplication(applicationId)
        if (!result.success) {
            toast.error("Sorry something went wrong!")
            console.log(result.message)
        }

        toast.success("Application deleted!")
        router.push('/applications')
        setOpen(false)
    }

    function  handleDeleteApplication() {
        setContent(<PopUpDeleteModal onClose={() => setOpen(false)} onConfirm={deleteApplicationTrigger} applicationName={`${company} - ${position}`}/>)
        setOpen(true)
    }

    return (
        <section className="flex flex-col justify-between w-full bg-white border border-delete-border p-5 rounded-xl h-fit gap-y-2 lg:flex-row">
            <div className="flex flex-col">
                <h2 className="text-[14px] tracking-wider"> Remove this application </h2>
                <p className="text-[12px]"> Permanently deletes this job and all associated data </p>
            </div>
            <ButtonIcon 
                buttonOptions={{
                    onClick: () => handleDeleteApplication(), 
                    className: "border border-delete-border p-1 px-3 rounded-md hover:bg-red-50 transition cursor-pointer",
                    arialLabel: "delete application"
                }} 
                labelOptions={{label: "Delete application", className: "text-red-600 text-center font-semibold"}} 
                />
        </section>
    )
} 

function DatesSection() {

    const { register } = useFormContext<Application>()

    return (
        <section className="w-full bg-white border border-slate-200 p-5 rounded-xl h-fit">
            <h2 className="text-gray text-md uppercase font-semibold tracking-wider"> Dates </h2>
            <div className="h-[1px] bg-black/10 w-full my-2"></div>
            <div className="grid grid-cols-1 gap-y-10">
                <InputComponent label={"Date Applied"} type="date" {...register("date_applied")}/>
                <InputComponent label={"Follow-up Date"} type="date" {...register("followup_date")} />
            </div>
        </section>
    )
}

function GenerateCoverLetterSection() {
    
    return (
        <section className="flex flex-col w-full bg-blue-100/50 border border-blue/25 p-5 rounded-xl h-fit gap-y-2">
            <h2 className="text-gray text-md uppercase font-semibold tracking-wider"> Cover Letter </h2>
            <div className="h-[1px] bg-black/10 w-full"></div>
            <p> Generate a professional cover letter in seconds. </p>
            <ButtonIcon 
                buttonOptions={{href: "/cover-letter", className: "text-center bg-gradient-blue p-3 w-full rounded-md", arialLabel: "cover letter"}} 
                labelOptions={{label: "Generate cover letter", className: "text-white font-semibold"}} 
                iconOptions={{icon: Zap, size:16, className:"me-2 text-white"}}   
            />
        </section>
    )
}
