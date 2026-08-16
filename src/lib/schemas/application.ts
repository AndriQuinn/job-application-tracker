import { z } from "zod"

export const jobInformationSchema = z.object({
    company: z.string().trim().min(1, "Company is required").max(200),
    position: z.string().trim().min(1, "Position is required").max(200),
    job_url: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
    salary_range: z.string().trim().max(100).optional(),
    employment_type: z.enum(["Full-Time", "Part-Time", "Contract", "Internship"]),
    location: z.string().trim().max(200).optional(),
})

export const applicationStatusSchema = z.object({
    status: z.enum(["applied", "interview", "offer", "rejected"]),
    date_applied: z.string().nullable(), 
    followup_date: z.string().nullable(),
})

export const recruiterContactSchema = z.object({
    recruit_name: z.string().trim().max(200).optional(),
    recruit_email: z.string().trim().email("Must be a valid email").optional().or(z.literal("")),
    job_source: z.enum(['LinkedIn', 'Company website', 'Referral', 'Job board', 'Github Jobs', 'Other']),
    referral: z.string().trim().max(50),
})

export const applicationFormSchema = z.object({
    jobInformationForm: jobInformationSchema,
    applicationStatusForm: applicationStatusSchema,
    recruiterContactForm: recruiterContactSchema,
    notes: z.string().trim().max(5000).optional(),
})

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

export const applicationFlatSchema = jobInformationSchema
    .merge(applicationStatusSchema)
    .merge(recruiterContactSchema)
    .extend({
        notes: z.string().trim().max(5000).optional(),
    })

// partial version for updates — every field becomes optional,
// but any field that IS present still gets validated against its real rule
export const applicationUpdateSchema = applicationFlatSchema.partial()

// derive the TypeScript type FROM the schema — no manually maintaining ApplicationFormType separately
export type ApplicationFormType = z.infer<typeof applicationFormSchema>
