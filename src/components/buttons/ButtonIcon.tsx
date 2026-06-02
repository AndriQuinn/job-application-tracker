import { ButtonBase } from "@/types/ButtonBase"
import ButtonContent from "./ButtonContent"

type ButtonProps = ButtonBase & {
  onClick: () => void
}

export default function ButtonIcon( {label, icon: Icon, arialLabel, onClick, className} : ButtonProps) {
    
    return (
        <button className={`flex justify-center items-center rounded-lg cursor-pointer ${className}`} onClick={onClick} aria-label={arialLabel}> 
            <ButtonContent label={label} icon={Icon}/>
        </button>
    )

}
