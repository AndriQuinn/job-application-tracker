
"use client"

import "@/app/globals.css"
import { useModal } from "@/context/ModalContext"
import { useEffect, useRef } from "react";

type ContentProps = {
    children: React.ReactNode
    open: boolean
}

type ModalProps = {
    children?: React.ReactNode
}

export default function Modal({ children } : ModalProps) {

    const modalRef = useRef<HTMLDivElement>(null)
    const { open, setOpen, content } = useModal();
    const openClass = open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
    const handleToggleModal = () => setOpen(!open)

    useEffect(() => {

        if (!open) return

        document.body.style.overflow = "hidden"

        modalRef.current?.focus()

        const handleKeyDown = (e: KeyboardEvent) => {

            if (!open) return

            if (e.key === "Escape") setOpen(!open)

            if (e.key === "Tab") {
                const focusable = modalRef.current?.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                )

                if (!focusable || focusable.length === 0) return

                const first = focusable[0] as HTMLElement
                const last = focusable[focusable.length - 1] as HTMLElement

                // shift+tab on first → go to last
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault()
                    last.focus()
                }

                // tab on last → go to first
                if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault()
                    first.focus()   
                }
            }
        }

        window.addEventListener("keydown", handleKeyDown)

        return () => {
            document.body.style.overflow = ""
            window.removeEventListener("keydown", handleKeyDown)
        }

    },[open])

    return (
        <div className={`flex flex-col justify-center items-center bg-white/10 backdrop-blur-xs border border-white/20 rounded-xl fixed z-50 inset-0 overflow-hidden transition-all ${openClass}`} tabIndex={-1} ref={modalRef}>
            {content}
            {/* {children} */}
        </div>
    )
}
