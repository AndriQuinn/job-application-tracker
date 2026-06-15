import { LucideIcon } from "lucide-react"
import IconComponent from "../IconComponent."
import { ButtonBase } from "@/types/ButtonBase"

type ButtonContentProps = Pick<ButtonBase, "label" | "icon" |  "size" |  "alt"   > & {
    startIcon?: LucideIcon | string
    endIcon?: LucideIcon | string
}

export default function ButtonContent({ label, icon: Icon, alt = "icon", size = 20, startIcon, endIcon } : ButtonContentProps) {

    return (
        <div className="flex flex-row items-center">
            {(Icon || startIcon)  && (<IconComponent icon={startIcon || Icon} size={size} alt={alt} className="me-2"/>)}
            {label && (<span className="text-sm">{label}</span>)}
            {endIcon && (<IconComponent icon={endIcon} size={size} alt={alt} className="ms-2"/>)}
        </div>
    )
}
