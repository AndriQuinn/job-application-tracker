import Link from "next/link"
import ButtonContent from "./ButtonContent"
import { ButtonBase } from "@/types/ButtonBase"
import { LucideIcon } from "lucide-react"

type LinkButtonProps = ButtonBase & {
    href?: string 
    external?: string 
    startIcon?: LucideIcon | string
    endIcon?: LucideIcon | string
}

export default function LinkButton( {label, icon: Icon, arialLabel, href, className, external, children, size, startIcon, endIcon} : LinkButtonProps) {

    const content = children ? (children) : <ButtonContent label={label} icon={Icon} size={size} startIcon={startIcon} endIcon={endIcon}/>

    if (external) {
        return (
            <a className={`flex justify-center items-center rounded-lg cursor-pointer ${className}`} href={external} aria-label={arialLabel} >
                {content}
            </a>
        )   
    }

    return (
        <Link className={`flex justify-center items-center rounded-lg cursor-pointer ${className}`} href={href?? "/"} aria-label={arialLabel}> 
            {content}
        </Link>
    )
}
