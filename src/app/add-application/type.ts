export const defaultValues: ApplicationFormType = {
    jobInformationForm: {
        companyName: "",
        role: "",
        jobURL: "",
        location: "",   
        salaryRange: "",
        employmentType: "Full-Time",
    },
    applicationStatusForm: {
        status: "applied",
        dateApplied: null,
        followUpDate: null,
    },
    recruiterContactForm: {
        name: "",
        email: "",
        source: "LinkedIn",
    },
    notes: "",
}

export type ApplicationFormType = {
    jobInformationForm: JobInformationForm
    applicationStatusForm: ApplicationStatusForm
    recruiterContactForm: RecruiterContactForm
    notes: string
}

export type JobInformationForm = {
    companyName: string
    role: string
    jobURL: string
    location: string
    salaryRange: string
    employmentType: "Full-Time" | "Part-Time" | "Contract" | "Freelance" | "Internship" 
}

export type ApplicationStatusForm = {
    status: "applied" | "interview" | "offer" | "rejected" 
    dateApplied: string | null
    followUpDate: string | null
}

export type RecruiterContactForm = {
    name: string
    email: string
    source: "LinkedIn" | "Company website" | "Referral"| "Job board" | "Github Jobs"|  "Other"
}

