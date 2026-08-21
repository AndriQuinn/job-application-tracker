import Image from "next/image"
import { LucideIcon } from "lucide-react"

export type IconProps = {
    size?: number
    alt?: string 
    className?: string
    icon?: LucideIcon | string 
}

export default function IconComponent({icon: Icon, alt, className, size = 20} : IconProps) {

    if (!Icon) return null
    
    return (
        <>
            {typeof Icon === "string" ?
                    <Image src={Icon} alt={alt ?? "icon"} width={size} height={size} className={className ?? ""} style={{display: "block"}}/>
                    : <Icon size={size} className={className ?? ""} /> 
            }
        </>
    )
}
