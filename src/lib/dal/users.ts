import { UserStat, Application } from "@/types"
import { createSupabaseServerClient } from "../supabase/server"
import { requireUser } from "../auth"
import { checkRedisCache, setRedisCache } from "../redis/cache"
import { ApplicationsByStatus } from "@/types"
import { AppError } from "../errors"
import { RedisKeys } from "../redis/redisKey"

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

    const user = await requireUser(supabaseServer)

    const result = await checkRedisCache<{ allTime: UserStat, weekly: UserStat }>(RedisKeys.statsByUser(user.id))
    if (result.hit) {
        console.log("Cache: ", result.hit)
        return result.body!
    }

    console.log("Cache: ", result.hit)

    const [{ data: allTimeStats, error: allTimeError },{ data: weeklyStats, error: weeklyError }] = await Promise.all([
        supabaseServer.rpc('count_applications').maybeSingle(),
        supabaseServer.rpc('count_applications', { days_back: 7 }).maybeSingle()
    ])

    if (allTimeError) {
        console.log('SERVER ERROR in fetching dashboard stats: ', allTimeError)
        throw new Error("Server error in getting application stats")
    }

    if (weeklyError) {
        console.log('Error in fetching weekly report: ', weeklyError)
        return { 
            allTime: allTimeStats as UserStat,
            weekly: {applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
        }
    }

    await setRedisCache(RedisKeys.statsByUser(user.id), {
        allTime: allTimeStats as UserStat,
        weekly: weeklyStats as UserStat
    })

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
export async function getRecentApplication(): Promise<Application[]> {

    const supabaseServer = await createSupabaseServerClient()

    const user = await requireUser(supabaseServer)

    const result = await checkRedisCache<Application[]>(RedisKeys.recentApplicationsByUser(user.id))
    if (result.hit) return result.body!

    const { data, error } = await supabaseServer
        .rpc('get_recent_applications')
        .eq('user_id', user!.id)
    
    if (error) {
        console.log("SERVER ERROR in Getting Recent Application: ",error)    
        throw new AppError('Something went wrong in getting recent applications', 'DB_ERROR')
    }

    await setRedisCache(RedisKeys.recentApplicationsByUser(user.id), data)
    return data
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
export async function getAllApplicationsByStatus(): Promise<ApplicationsByStatus> {
    
    const supabaseServer = await createSupabaseServerClient()
    
    const user = await requireUser(supabaseServer)
    
    const result = await checkRedisCache<ApplicationsByStatus>(RedisKeys.allApplicationsByStatus(user.id))
    
    if(result.hit) return result.body!
    
    const { data, error } = await supabaseServer
        .from('applications')
        .select('*')
        .order('date_added', { ascending: false })
        .eq('user_id', user!.id)
        
    if (error) {
        console.log('SERVER ERROR in fetching Application by Status:', error)
        throw new AppError('Something went wrong in getting application by status', 'DB_ERROR')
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

    await setRedisCache(RedisKeys.allApplicationsByStatus(user.id), {
        applied: grouped.applied,
        interview: grouped.interview,
        offer: grouped.offer,
        rejected: grouped.rejected,
    })

    return {
        applied: grouped.applied,
        interview: grouped.interview,
        offer: grouped.offer,
        rejected: grouped.rejected,
    }
}

/**

Retrieves an application belonging to the authenticated user.

@param applicationId The unique identifier of the application.
@returns The application data, or null if not found or an error occurs.
*/
export async function getApplicationInfo(applicationId: string): Promise<Application> {

    const supabaseServer = await createSupabaseServerClient()

    const user = await requireUser(supabaseServer)

    const result = await checkRedisCache<Application>(RedisKeys.applicationCache(user.id,applicationId))
    if (result.hit) return result.body!

    const { data, error } = await supabaseServer
        .from('applications')
        .select()
        .eq('application_id', applicationId)
        .eq('user_id', user!.id)
        .single()

    if (error) {
        console.log('SERVER ERROR in getting application info: ', error)
        throw new AppError('Something went wrong in getting application info', 'DB_ERROR')
    }

    await setRedisCache(RedisKeys.applicationCache(user.id,applicationId), data)

    return data
}
