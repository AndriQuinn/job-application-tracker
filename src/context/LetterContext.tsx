
'use client'

import { createContext, useContext, useState } from "react"

type LetterContextType = {
    coverLetter: string | React.ReactNode
    setCoverLetter: React.Dispatch<React.SetStateAction<string | React.ReactNode>>
}

const LetterContext = createContext<LetterContextType | null>(null)

export function LetterProvider({ children }: {children: React.ReactNode}) {

    const [ coverLetter, setCoverLetter] = useState<string | React.ReactNode>(`Dear Hiring Manager,

I'm writing to express my strong interest in the Staff Engineer role at Vercel. With five years of hands-on React and Next.js experience — and having shipped three production applications to real users — I'm drawn to Vercel's mission of making the web faster and more accessible for every developer.

In my current role, I led a team of four engineers to deliver a high-traffic platform that processes over two million requests daily. That experience taught me not just how to write resilient frontend code, but how to make architectural decisions that hold up under load and team growth.

What excites me most about Vercel is the intersection of developer experience and infrastructure performance — two things I've spent my career caring about deeply. I'd love to bring that focus to your team.

Thank you for your time. I'd welcome the chance to talk more.`
)

    return (
        <LetterContext.Provider value={{ coverLetter, setCoverLetter}}>
            {children}
        </LetterContext.Provider>
    )
}

export function useCoverLetter() {
    const context = useContext(LetterContext)
    if (!context) throw new Error("Error in letter context")
    return context
}
