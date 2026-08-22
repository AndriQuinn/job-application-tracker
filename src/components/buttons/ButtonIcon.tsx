
import Link from "next/link"
import IconComponent from "../IconComponent."
import { IconProps } from "../IconComponent."

export type ButtonOptions = {
    defaultStyle?: boolean
    href?: string
    external?: string
    label?: string
    arialLabel?: string
    className?: string
    alt?: string
    type?: "button" | "submit" | "reset" | undefined
    disabled?: boolean
    onClick?: (...args: any[]) => void | Promise<void> // eslint-disable-line @typescript-eslint/no-explicit-any
}

type LabelOptions = {
    label?: string
    className?: string
}

export function ButtonIcon({
    buttonOptions, 
    labelOptions = null,
    iconOptions = null,
    frontIconOptions = null, 
    backIconOptions = null, 
    children = null
}: 
{
    buttonOptions: ButtonOptions | null, 
    labelOptions?: LabelOptions | null | string
    iconOptions?: Partial<IconProps> | null,
    frontIconOptions?: Partial<IconProps> | null, 
    backIconOptions?: Partial<IconProps> | null, 
    children?: React.ReactNode
}) {

    const content = children ?? <ButtonContent iconOptions={iconOptions} labelOptions={labelOptions} frontIconOptions={frontIconOptions} backIconOptions={backIconOptions}/>

    return  (

        (buttonOptions?.href || buttonOptions?.external)  ?
            (buttonOptions?.href) ? 
                <Link className={`${buttonOptions?.className} ${buttonOptions?.defaultStyle && "flex justify-center items-center rounded-lg cursor-pointer "}` } href={buttonOptions.href} aria-label={buttonOptions.arialLabel}> 
                    {content}
                </Link>
                :
                <a className={`${buttonOptions?.className} ${buttonOptions?.defaultStyle && "flex justify-center items-center rounded-lg cursor-pointer "}` } href={buttonOptions.external} aria-label={buttonOptions.arialLabel} >
                    {content}
                </a>
        :
        <button 
            className={`${buttonOptions?.className} ${buttonOptions?.defaultStyle && "flex justify-center items-center rounded-lg cursor-pointer "}` }
            onClick={buttonOptions!.onClick} 
            aria-label={buttonOptions?.arialLabel ?? ""} 
            type={buttonOptions?.type ?? "button"} 
            disabled={buttonOptions?.disabled ?? false}
        > 
            {content}
        </button>
    )
}

function ButtonContent({
    iconOptions = null,
    labelOptions = null,
    frontIconOptions = null,
    backIconOptions = null
}: 
{
    iconOptions: Partial<IconProps> | null,
    labelOptions?: LabelOptions | null | string
    frontIconOptions: Partial<IconProps> | null, 
    backIconOptions: Partial<IconProps> | null, 
}){
    return (
        <div className="flex flex-row items-center justify-center">
            {(iconOptions || frontIconOptions)  && 
                (<IconComponent 
                    icon={iconOptions?.icon || frontIconOptions?.icon} 
                    size={(iconOptions?.size || frontIconOptions?.size)?? 14} 
                    alt={iconOptions?.alt || frontIconOptions?.alt} 
                    className={(iconOptions?.className || frontIconOptions?.className) ?? `${labelOptions ? "me-2" : "m-0"}`}
                />)
            }
            {labelOptions && (typeof labelOptions === "string" ? labelOptions : <span className={labelOptions.className}> {labelOptions.label} </span>)}
            {(backIconOptions)  && 
                (<IconComponent 
                    icon={backIconOptions?.icon} 
                    size={(backIconOptions?.size)} 
                    alt={backIconOptions?.alt ?? "icon"} 
                    className={(backIconOptions?.className) ?? `${labelOptions ? "ms-2" : "m-0"}`}
                />)
            }
        </div>
    )
}
