import Image from "next/image"
import { ButtonBase } from "@/types/ButtonBase"
import { LucideIcon } from "lucide-react"

type IconProps = Pick<ButtonBase, "size" | "alt"  | "className" | "icon" >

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
