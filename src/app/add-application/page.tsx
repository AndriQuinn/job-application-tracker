
'use client'

import "@/app/globals.css";
import { AppSideBar } from "@/components/layout";
import { robotoCondensed } from "@/fonts/Fonts";
import ButtonIcon from "@/components/buttons/ButtonIcon";
import { useState} from "react";
import { addNewApplication } from "@/lib/actions";
import { ChevronDown } from "lucide-react";
import IconComponent from "@/components/IconComponent.";
import { useForm, FormProvider, useFormContext, Controller } from "react-hook-form"
import { ApplicationFormType, defaultValues } from "./type"
import { forwardRef } from "react"
import { useRouter } from "next/navigation"
import { StatusBadge, StatusIndicatorComponent } from "@/components/Status";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string }

type ComboBoxProps = {
    options: string[]
    value: string
    className?: string
    label: string
    onChange: (option: string) => void
}

export default function AddApplicationPage() {

    return (
        <div className="grid grid-cols-6 bg-surface min-h-screen overflow-hidden">
            <AppSideBar/>
            <AddApplicationSection/> 
        </div>  
    )
}

function AddApplicationSection() {

    const methods = useForm<ApplicationFormType>({ defaultValues })
    const router = useRouter()

    async function onSubmit(data: ApplicationFormType) {
        const result = await addNewApplication(data)
        router.push('/dashboard')
    }

    return (
        <main className="flex flex-col col-span-5 px-8 py-12 gap-y-8 h-screen overflow-y-auto">
            <header className="flex flex-col gap-y-1">
                <h1 className={`text-black text-2xl font-semibold  ${robotoCondensed}`}> Add Application </h1>
                <h2 className="text-gray text-sm"> Track a new job you've applied to or plan to apply for </h2>
            </header>
            
                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-y-5">
                        <JobInformationSection/>
                        <ApplicationStatusSection/>
                        <ContactNRecruiterSection/>
                        <NotesSection/>
                        <div className="flex flex-row w-[50vw] justify-end gap-x-4">
                            <ButtonIcon className="bg-white border border-surface-border py-2 px-4" label="Cancel" onClick={() => router.back()}/>
                            <button type="submit" className="px-4 py-2 bg-gradient-blue text-white rounded-lg cursor-pointer">
                                Save application
                            </button>
                        </div>
                    </form>
                </FormProvider>
            
        </main>
    )
}

function JobInformationSection() {

    const { register, control } = useFormContext<ApplicationFormType>()
    const EMPLOYMENT_TYPE = ["Full-Time","Part-Time","Contract","Freelance","Internship",]
    
    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Job Information </h2>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="grid grid-cols-2 gap-4 py-4 px-5">
                <InputComponent label="Company name" placeholder="eg.Stripe, Vercel, Linear" required {...register("jobInformationForm.companyName")}/>
                <InputComponent label="Role / Job title" placeholder="eg.Senior Frontend Engineer" required {...register("jobInformationForm.role")}/>
                <InputComponent label="Job posting URL" placeholder="https://jobs.company.com/..." {...register("jobInformationForm.jobURL")}/>
                <InputComponent label="Location" placeholder="eg.Remote, Manila, New York" {...register("jobInformationForm.location")}/>
                <InputComponent label="Salary range" placeholder="eg.$120-$150k" {...register("jobInformationForm.salaryRange")}/>
                <Controller
                    name="jobInformationForm.employmentType"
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

    const { register, control, getValues } = useFormContext<ApplicationFormType>()

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Application status </h2>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="py-4 px-5">
                <h2>Where are you in the process?</h2>
                <Controller
                    name="applicationStatusForm.status"
                    control={control}
                    render={({ field }) => (
                        <div className="flex flex-row gap-x-4">
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("applied")}> 
                                <StatusBadge status="applied" active={field.value == "applied"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("interview")}> 
                                <StatusBadge status="interview" active={field.value == "interview"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("offer")}> 
                                <StatusIndicatorComponent status={"offer"}/>
                                <StatusBadge status="offer" active={field.value == "offer"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                            <button className="bg-transparent cursor-pointer" type="button" onClick={() => field.onChange("rejected")}> 
                                <StatusBadge status="rejected" active={field.value == "rejected"} className="text-[10px] font-semibold py-[6px] px-[12px] rounded-full capitalize"/>
                            </button>
                        </div>  
                    )}
                />
                <div className="grid grid-cols-2 gap-4 my-4">
                    <InputComponent label={'Date applied'} type="date" {...register("applicationStatusForm.dateApplied")}/>
                    <InputComponent label={'Follow-up date'} type="date" {...register("applicationStatusForm.followUpDate")}/>
                </div>
            </div>

        </section>
    )
}

function ContactNRecruiterSection() {

    const { register, control } = useFormContext<ApplicationFormType>()
    const JOB_SOURCE = ['LinkedIn', 'Company website', 'Referral', 'Job board', 'Github Jobs', 'Other']

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Application status </h2>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="grid grid-cols-2 gap-4 py-4 px-5">
                
                <InputComponent label={'Recruiter / Contact name'} placeholder="eg.Jane Doe" {...register("recruiterContactForm.name")}/>
                <InputComponent label={'Contact email'} placeholder="recruiter@gmail.com" {...register("recruiterContactForm.email")}/>
                <Controller
                    name="recruiterContactForm.source"
                    control={control}
                    render={({ field }) => (
                        <ComboBox
                            label={'How did you find this role?'}
                            options={JOB_SOURCE}
                            value={field.value}
                            onChange={field.onChange}
                            className="bg-surface border border-surface-border"
                        />
                    )}
                />
                <InputComponent label={'Referral name'} placeholder="Who reffered you? (optional)" {...register("recruiterContactForm.name")}/>
            </div>

        </section>
    )
}

function NotesSection() {

    const { register } = useFormContext<ApplicationFormType>()

    return (
        <section className="flex flex-col bg-white w-[50vw] rounded-xl border border-surface-border">
            <header className="flex flex-col py-4 px-5">
                <h2 className="text-sm font-semibold"> Notes </h2>
            </header>
            <div className="bg-surface-border h-[1px] w-full"></div>
            <div className="py-4 px-5">
                <InputComponent label={'Addtional notes'} placeholder="Interview notes, things to research, what excites you about this role..." {...register("notes")}/>
            </div>

        </section>
    )
}

const InputComponent = forwardRef<HTMLInputElement, InputProps>(
    ({ label, type="text", placeholder, required, ...rest }, ref) => (
         <div className="flex flex-col self-start gap-y-2">
                <label className="text-sm"> {label} </label>
                <input ref={ref} type={type} placeholder={placeholder} required={required} {...rest} className="text-sm px-4 py-2 bg-surface rounded-lg border border-surface-border"/>
         </div>
    )
)

function ComboBox({options, value, className, onChange, label}: ComboBoxProps) {

    const [open, setOpen] = useState(false)

    function handleOnChange(newValue: string) {
        onChange(newValue)
        setOpen(false)
    }

    return (
        <div className="relative flex flex-col self-start gap-y-2">
            <label className="text-sm"> {label} </label>
            <button onClick={() => setOpen(!open)} type="button" className={`flex justify-between items-center text-sm px-4 py-2 bg-surface rounded-lg border border-surface-border cursor-pointer ${className}`}>                
                {value}
                <IconComponent icon={ChevronDown} size={14} className={ `transition ${open ? "rotate-180" : "rotate-0"}`}/>
            </button>
            {open && 
                <div className="absolute top-full mt-1 flex flex-col w-full z-10 border">
                    {options.map((opt,index) => (
                        <button onClick={() => handleOnChange(opt)} type="button" className={`flex justify-between p-2 text-sm items-center cursor-pointer bg-surface`} key={index}>
                                {opt}
                        </button>
                    ))}
                </div>               
            }
        </div>
    )
}
