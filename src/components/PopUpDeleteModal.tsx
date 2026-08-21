
'use client'

import { Trash2 } from "lucide-react"
import { robotoCondensed } from "@/fonts/Fonts"
import { ButtonIcon } from "./buttons/ButtonIcon"
import IconComponent from "./IconComponent."

type ModalContentProps = {
    onClose: () => void
    onConfirm: () => void
    applicationName: string | null
}

export function PopUpDeleteModal({onClose, onConfirm, applicationName} : ModalContentProps) {
    return (
        <div className="flex flex-col bg-white h-auto w-full p-6 gap-y-4 rounded-xl bg-white border border-slate-200 md:w-[50vw] xl:w-[25vw]"> 
            <div className="p-2 bg-red-50 border border-delete-border text-red-600 rounded-md w-fit">
                <IconComponent icon={Trash2} className="" size={20} rounded-xl/>
            </div>
            <h2 className={`font-bold ${robotoCondensed}`}> Remove application? </h2>
            <p className="leading-relaxed text-xs"> This will permanently delete <span className="font-bold"> {applicationName} </span>. This action cannot be undone. </p>
            <div className="flex flex-row justify-end gap-x-4">
                <ButtonIcon 
                    buttonOptions={{
                        onClick: onClose,
                        className: "px-4 py-2 border rounded-lg border-slate-200 cursor-pointer"
                    }} 
                    labelOptions={{label: "Cancel", className: "text-gray font-semibold"}} 
                />
                <ButtonIcon 
                    buttonOptions={{onClick: onConfirm, className: "px-4 py-2  bg-red-600 rounded-lg border-slate-200 cursor-pointer"}} 
                    labelOptions={{label: "Yes, delete it",  className: "text-white font-semibold"}} 
                    
                />
            </div>
        </div>
    )
}
