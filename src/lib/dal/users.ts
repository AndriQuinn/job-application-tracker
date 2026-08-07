import { UserStat, Application } from "@/types"
import { createSupabaseServerClient } from "../supabase/server"


/**
 * Retrieves application statistics for the authenticated user.
 *
 * Fetches two sets of aggregated data from the database in parallel:
 * - All-time application statistics.
 * - Statistics for the last 7 days.
 *
 * Statistics are calculated by the `count_applications` PostgreSQL
 * stored procedure to avoid multiple client-side queries.
 *
 * Error handling:
 * - If the all-time query fails, both result sets fall back to empty statistics.
 * - If only the weekly query fails, all-time statistics are still returned while
 *   weekly statistics fall back to empty values.
 *
 * @returns An object containing all-time and weekly application statistics.
 */
export async function getApplicationStats(): Promise<{ allTime: UserStat, weekly: UserStat }> {

    const supabaseServer = await createSupabaseServerClient()

    const [{ data: allTimeStats, error: allTimeError },{ data: weeklyStats, error: weeklyError }] = await Promise.all([
        supabaseServer.rpc('count_applications').maybeSingle(),
        supabaseServer.rpc('count_applications', { days_back: 7 }).maybeSingle()
    ])

    if (allTimeError) {
        console.log('Error in fetching dashboard stats: ', allTimeError)
        return { 
            allTime: { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 },
            weekly: { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
        }
    }

    if (weeklyError) {
        console.log('Error in fetching weekly report: ', weeklyError)
        return { 
            allTime: allTimeStats as UserStat,
            weekly: {applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
        }
    }
  
    return {
        allTime: allTimeStats as UserStat,
        weekly: weeklyStats as UserStat
    }
}

/**
 * Retrieves the authenticated user's most recent job applications.
 *
 * Uses the `get_recent_applications` PostgreSQL stored procedure to
 * return a list of recently created or updated applications for the
 * dashboard's "Recent Applications" section.
 *
 * If the query fails, an empty array is returned instead of throwing
 * an error, allowing the UI to render without recent activity.
 *
 * @returns A list of recent job applications, or an empty array if the query fails.
 */
export async function getRecentApplicaiton(): Promise<Application[]> {

    const supabaseServer = await createSupabaseServerClient()
  
    const { data, error } = await supabaseServer
        .rpc('get_recent_applications')
    
    if (data) return data
  
    console.log('Server Error in fetching User Recent Applications: ', error)
    return [] // Return an empty list so the dashboard can render even if the query fails.
}

/**
 * Retrieves all job applications for the authenticated user and groups
 * them by application status.
 *
 * Applications are ordered by their creation date (newest first) before
 * being categorized into the following groups:
 * - Applied
 * - Interview
 * - Offer
 * - Rejected
 *
 * The function also generates summary statistics for each status and
 * the total number of applications. If the database query fails,
 * empty collections and zeroed statistics are returned.
 *
 * @returns An object containing grouped applications and status counts.
 */
export async function getAllApplicationsByStatus() {

    const supabaseServer = await createSupabaseServerClient()
    const { data, error } = await supabaseServer
        .from('applications')
        .select('*')
        .order('date_added', { ascending: false })
        
    if (error) {
        console.log('Server Error in fetching Application by Status:', error)
        return { applied: [], interview: [], offer: [], rejected: [], stats:  { 
            applied: 0,
            interview: 0,
            offer: 0,
            rejected: 0,
            total: 0 
        }} 
    }

    const applications = (data ?? []) as Application[]

    // Group applications by status for the Kanban board and dashboard statistics.
    const grouped = {
        applied: [] as Application[],
        interview: [] as Application[],
        offer: [] as Application[],
        rejected: [] as Application[],
    };

    for (const application of applications) {
        grouped[application.status!].push(application);
    }

    return {
        applied: grouped.applied,
        interview: grouped.interview,
        offer: grouped.offer,
        rejected: grouped.rejected,
        stats: { 
            applied: grouped.applied.length,
            interview: grouped.interview.length,
            offer: grouped.offer.length,
            rejected: grouped.rejected.length,
            total: applications.length 
        }
    }
}

/**
 * Deletes a job application by its unique identifier.
 *
 * Removes the corresponding record from the `applications` table.
 * If the deletion fails, the error is logged and no exception is thrown.
 *
 * @param applicationId The unique identifier of the application to delete.
 * @returns A promise that resolves when the delete operation completes.
 */
export async function deleteApplication(applicationId: string) {

    const supabaseServer = await createSupabaseServerClient()
  
    const { error } = await supabaseServer 
        .from('applications')
        .delete()
        .eq('application_id', applicationId)
  
    if (error) console.log('Server error in deleting application: ', error)
}
