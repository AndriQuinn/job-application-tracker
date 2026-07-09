import { UserStat, ApplicationInfo } from "@/types"
import { createSupabaseServerClient } from "../supabase/server"

export async function getApplicationStats(): Promise<UserStat> {

  const supabaseServer = await createSupabaseServerClient()

  const { data, error } = await supabaseServer
    .rpc('get_application_stats')
    .maybeSingle<UserStat>()

  if (error) {
    console.log('Server Error in fetching User Stat: ', error)
    return { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
  }

  if (data) return data
  
  return { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
}

export async function getRecentApplicaiton(): Promise<ApplicationInfo[]> {

  const supabaseServer = await createSupabaseServerClient()

  const { data, error } = await supabaseServer
    .rpc('get_recent_applications')
  
  if (data) return data

  console.log('Server Error in fetching User Recent Applications: ', error)
  return []
}

export async function getAllApplicationsByStatus() {

  const supabaseServer = await createSupabaseServerClient()

  const [ appliedResult, interviewResult, offerResult, rejectedResult, stats] = await Promise.all([
    supabaseServer.rpc('get_applications_by_status', { p_status: 'applied' }),
    supabaseServer.rpc('get_applications_by_status', { p_status: 'interview' }),
    supabaseServer.rpc('get_applications_by_status', { p_status: 'offer' }),
    supabaseServer.rpc('get_applications_by_status', { p_status: 'rejected' }),
    getApplicationStats()
  ])
  
  if (appliedResult.error || interviewResult.error || offerResult.error || rejectedResult.error) {
    console.log('Server Error in fetching Application by Status: ', {
      applied: appliedResult.error,
      interview: interviewResult.error,
      offer: offerResult.error,
      rejected: rejectedResult.error
    })

    return {
      applied: (appliedResult.data ?? []) as ApplicationInfo[],
      interview: (interviewResult.data ?? []) as ApplicationInfo[],
      offer: (offerResult.data ?? []) as ApplicationInfo[],
      rejected: (rejectedResult.data ?? []) as ApplicationInfo[],
      stats
    }
  }
    
  return {
    applied: appliedResult.data as ApplicationInfo[],
    interview: interviewResult.data as ApplicationInfo[] ,
    offer: offerResult.data as ApplicationInfo[],
    rejected: rejectedResult.data as ApplicationInfo[],
    stats
  }
}

export async function deleteApplication(applicationId: string) {

  const supabaseServer = await createSupabaseServerClient()

  const { error } = await supabaseServer 
    .from('applications')
    .delete()
    .eq('application_id', applicationId)

  if (error) console.log('Server error in deleting application: ', error)
}
