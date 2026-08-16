import { z } from "zod"

export const coverLetterSchema = z.object({
    company: z.string().trim().min(1, "Company is required").max(100),
    position: z.string().trim().min(1, "Position is required").max(100),
    aboutUser: z.string().trim().min(1, "Position is required").max(100),
    tone: z.enum(['Professional','Conversational', 'Concise']),
    userId: z.string().trim().max(50),
    fullName: z.string().trim().max(100)
})

export type coverLetterFormType = z.infer<typeof coverLetterSchema>

export const defaultValues: coverLetterFormType = {
    company: "",
    position: "",
    aboutUser: "",
    tone: "Professional",
    userId: "",
    fullName: ""
}
