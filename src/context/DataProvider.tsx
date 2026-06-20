"use client"

import { createContext, useContext, useState } from "react"

type ToggleModalType = {
    open: boolean
    setOpen: (open: boolean) => void 
}

const ModalContext = createContext<ToggleModalType | null>(null)

export function ModalProvider({ children }: { children: React.ReactNode }) {

    const [open, setOpen] = useState(false)

    return (
        <ModalContext.Provider value={{open, setOpen}}>
            {children}
        </ModalContext.Provider>
    )
}

export function useModal() {
    const context = useContext(ModalContext)
    if (!context) throw new Error("Error in context")
    return context
}
