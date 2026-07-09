"use client"

import { createContext, useContext, useState } from "react"
import Modal from "@/components/Modal"

type ToggleModalType = {
    open: boolean
    setOpen: (open: boolean) => void 
    content: React.ReactNode
    setContent: (content: React.ReactNode) => void
}

const ModalContext = createContext<ToggleModalType | null>(null)

export function ModalProvider({ children }: { children: React.ReactNode }) {

    const [open, setOpen] = useState(false)
    const [content, setContent] = useState<React.ReactNode>()

    return (
        <ModalContext.Provider value={{open, setOpen, content, setContent}}>
            {children}
        </ModalContext.Provider>
    )
}

export function useModal() {
    const context = useContext(ModalContext)
    if (!context) throw new Error("Error in context")
    return context
}
