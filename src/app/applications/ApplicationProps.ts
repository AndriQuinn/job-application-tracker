import { ApplicationInfo, ProfileBarProps, UserStat } from "@/types"

export type ApplictionSectionProps = {
    applied: ApplicationInfo[] 
    interview: ApplicationInfo[]  
    offer: ApplicationInfo[]  
    rejected: ApplicationInfo[]  
    stats: UserStat, 
}

export type ApplicationPageProps = {
    applicationSection: ApplictionSectionProps
    profile: ProfileBarProps
}