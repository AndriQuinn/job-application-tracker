import { Application } from "@/types"

export const defaultValues: ApplicationFormType = {
    jobInformationForm: {
        company: "",
        position: "",
        job_url: "",
        location: "",   
        salary_range: "",
        employment_type: "Full-Time",
    },
    applicationStatusForm: {
        status: "applied",
        date_applied: null,
        followup_date: null,
    },
    recruiterContactForm: {
        recruit_name: "",
        recruit_email: "",
        job_source: "LinkedIn",
        referral: ""
    },
    notes: "",
}

export type ApplicationFormType = {
    jobInformationForm: JobInformationForm
    applicationStatusForm: ApplicationStatusForm
    recruiterContactForm: RecruiterContactForm
    notes: string
}

export type JobInformationForm = Pick<Application, "company" | "position" | "job_url" | "location" | "salary_range" | "employment_type">

export type ApplicationStatusForm = Pick<Application, "status" | "date_applied" | "followup_date">

export type RecruiterContactForm = Pick<Application, "recruit_name" | "recruit_email" | "referral" |"job_source">
