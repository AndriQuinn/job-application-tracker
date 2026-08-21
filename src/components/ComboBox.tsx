
'use client'

import IconComponent from "./IconComponent."
import { ChevronDown } from "lucide-react"
import { useState } from "react"

type ComboBoxProps = {
    options: string[]
    value: string | null
    className?: string
    label?: string
    onChange: (option: string) => void
}

export function ComboBox({options, value, className, onChange, label}: ComboBoxProps) {

    const [open, setOpen] = useState(false)

    function handleOnChange(newValue: string) {
        onChange(newValue)
        setOpen(false)
    }

    return (
        <div className="relative flex flex-col gap-y-2">
            {label && <label className="text-sm"> {label} </label>}
            <button onClick={() => setOpen(!open)} type="button" className={`flex justify-between items-center text-sm px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer ${className}`}>                
                {value}
                <IconComponent icon={ChevronDown} size={14} className={ `transition ${open ? "rotate-180" : "rotate-0"}`}/>
            </button>
            {open && 
                <div className="absolute top-full mt-1 flex flex-col w-full z-10 border border-slate-200 bg-slate-50  transition">
                    {options.map((opt,index) => (
                        <button onClick={() => handleOnChange(opt)} type="button" className={`flex justify-between p-2 text-sm items-center cursor-pointer bg-slate-50`} key={index} aria-label={opt}>
                                {opt}
                        </button>
                    ))}
                </div>               
            }
        </div>
    )
}
