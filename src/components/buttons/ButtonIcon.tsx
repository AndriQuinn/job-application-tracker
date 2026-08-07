'use client'

import { ButtonBase } from "@/types/ButtonBase"
import ButtonContent from "./ButtonContent"

type ButtonProps = ButtonBase & {
  onClick: (...args: any[]) => void
}

export default function ButtonIcon( {label, icon: Icon, arialLabel, onClick, className, size, children, type = "button", disabled=false } : ButtonProps) {

    const content = children ? (children) : <ButtonContent label={label} icon={Icon} size={size}/>
    
    return (
        <button className={`flex justify-center items-center rounded-lg cursor-pointer ${className}`} onClick={onClick} aria-label={arialLabel} type={type} disabled={disabled}> 
            {content}
        </button>
    )
}
