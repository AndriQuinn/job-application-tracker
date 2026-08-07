
'use client'

import { Trash2 } from "lucide-react"
import { robotoCondensed } from "@/fonts/Fonts"
import ButtonIcon from "./buttons/ButtonIcon"
import IconComponent from "./IconComponent."

type ModalContentProps = {
    onClose: () => void
    onConfirm: () => void
    applicationName: string | null
}

export function PopUpDeleteModal({onClose, onConfirm, applicationName} : ModalContentProps) {
    return (
        <div className="flex flex-col bg-white h-auto w-[25vw] p-6 gap-y-4 rounded-xl bg-white border border-surface-border"> 
            <div className="p-2 bg-delete-bg border border-delete-border text-delete-main rounded-md w-fit">
                <IconComponent icon={Trash2} className="" size={20} rounded-xl/>
            </div>
            <h2 className={`font-bold ${robotoCondensed}`}> Remove application? </h2>
            <p className="leading-relaxed text-xs"> This will permanently delete <span className="font-bold"> {applicationName} </span>. This action cannot be undone. </p>
            <div className="flex flex-row justify-end gap-x-4">
                <ButtonIcon onClick={onClose} label="Cancel" className="px-4 py-2 font-semibold border text-gray border-surface-border"/>
                <ButtonIcon onClick={onConfirm} label="Yes, delete it" className="px-4 py-2 text-white bg-delete-main font-semibold"/>
            </div>
        </div>
    )
}
