
'use client'

import { forwardRef } from "react"

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label?: string }

export const InputComponent = forwardRef<HTMLInputElement, InputProps>(
    ({ label, type="text", className, placeholder, required, ...rest }, ref) => (
         <div className="flex flex-col gap-y-2">
                <label className="text-gray text-[14px] uppercase font-semibold tracking-wider"> {label} </label>
                <input ref={ref} type={type} placeholder={placeholder} required={required} {...rest} className={`text-[14px] ${className}`}/>
         </div>
    )
)

InputComponent.displayName = "InputComponent"