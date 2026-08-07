import { LucideIcon } from "lucide-react"

export type ButtonBase = {
    label?: string
    icon?: LucideIcon | string
    arialLabel?: string
    className?: string
    children?: React.ReactNode
    size?: number
    alt?: string
    type?: "button" | "submit" | "reset" | undefined
    disabled?: boolean
}