import { ApplicationInfo, UserStat } from "@/types"

export type ApplictionSectionProps = {
    applied: ApplicationInfo[] 
    interview: ApplicationInfo[]  
    offer: ApplicationInfo[]  
    rejected: ApplicationInfo[]  
    stats: UserStat
}