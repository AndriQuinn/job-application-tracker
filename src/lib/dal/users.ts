import { UserStat, ApplicationInfo } from "@/types"
import { supabase } from "../supabase"

// export async function createUser(user: User) {

//     const { data, error } = await supabase
//     .from('users')
//     .insert({
//       user_id: user.id,
//       name: user.name,
//       email: user.email,
//       avatar_url: user.avatar_url,
//       provider: user.provider
//     })

//     if (error) console.log(error)
// }

// export async function isUserExist(user_id: string, provider: string) {

//   const { data: userExistData, error:userExistError } = await supabase
//     .from('users')
//     .select('user_id')
//     .eq('user_id', user_id)
//     .eq('provider', provider)
//     .single()
  
//   if (userExistData) return true
//   else return false
// }

export async function getUserInfo(user_id: string, provider: string) {

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('user_id', user_id)
    .eq('provider', provider)
    .single()
  
  return data
}

export async function getApplicationStats(user_id: string): Promise<UserStat> {

  const { data, error } = await supabase
    .rpc('get_application_stats', { p_user_id: user_id })
    .maybeSingle<UserStat>()

  if (data) return data
  return { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
}

export async function getRecentApplicaiton(user_id: string): Promise<ApplicationInfo[]> {

  const { data, error } = await supabase
    .rpc('get_recent_applications', { p_user_id: user_id })
  
  if (data) return data
  console.log('Server error: Something went wrong in fetching applications')
  return []
}

export async function getAllApplicationsByStatus(user_id: string) {


  const [ appliedResult, interviewResult, offerResult, rejectedResult, stats] = await Promise.all([
    supabase.rpc('get_applied_applications', { p_user_id: user_id }),
    supabase.rpc('get_interview_applications', { p_user_id: user_id }),
    supabase.rpc('get_offer_applications', { p_user_id: user_id }),
    supabase.rpc('get_rejected_applications', { p_user_id: user_id }),
    getApplicationStats(user_id)
  ])
  
  if (appliedResult.error) console.log(appliedResult.error)
  if (interviewResult.error) console.log(interviewResult.error)
  if (offerResult.error) console.log(offerResult.error)
  if (rejectedResult.error) console.log(rejectedResult.error)
  
  
  return {
    applied: appliedResult.data as ApplicationInfo[],
    interview: interviewResult.data as ApplicationInfo[] ,
    offer: offerResult.data as ApplicationInfo[],
    rejected: rejectedResult.data as ApplicationInfo[],
    stats
  }
}

export async function deleteApplication(userId: string, applicationId: string) {

  const { data, error } = await supabase 
    .from('applicatins')
    .delete()
    .eq('application_id', applicationId)
    .eq('user_id', userId)

  if (error) return error
  return data
}