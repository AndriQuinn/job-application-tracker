
'use server';

import { revalidatePath } from 'next/cache'
import { createSupabaseServerAdminClient, createSupabaseServerClient } from "../supabase/server";
import { redirect } from 'next/navigation'
import { ApplicationFormType } from "@/lib/schemas/application";
import { Application } from "@/types";
import { errorActionResponse, successActionResponse } from '../utils/response';
import { applicationFormSchema, applicationUpdateSchema } from "@/lib/schemas/application"
import { claimedIdempotencyKey } from '../redis/idempotency';
import { requireUser } from '../auth';
import { ServerActionResponse } from '@/types/ServerActionResponse';
import { checkActionRateLimit, checkUserRateLimit } from '../redis/ratelimit';
import { invalidateCache } from '../redis/cache';
import { RedisKeys } from '../redis/redisKey';
import { getRedis} from '../redis/redis';

const redis = await getRedis()

/**
 * Deletes a single job application belonging to the current user.
 *
 * Scoped to both `application_id` and `user_id` so a caller can't delete
 * another user's application even if RLS is misconfigured.
 *
 * @param applicationId - The `application_id` of the application to delete.
 *
 * @returns A {@link ServerActionResponse}:
 *   - `{ success: false }` — Supabase delete failed, or an unexpected
 *     exception was thrown (e.g. unauthenticated user).
 *   - `{ success: true }` — delete ran without error, even if zero rows
 *     matched (see `@remarks`).
 *
 * @remarks
 * - No "not found" distinction — a stale/wrong `applicationId` still returns
 *   `success: true`. Chain `.select()` to detect a 0-row match if needed.
 * - No `revalidatePath('/applications')` — caller must refresh manually.
 * - No idempotency key — safe since re-deleting is a no-op.
 */
export async function deleteApplication(applicationId: string): Promise<ServerActionResponse> {
    
    try {

        const supabaseServer = await createSupabaseServerClient()

        const user = await requireUser(supabaseServer)

        const { error: userRateLimit } = await checkUserRateLimit(RedisKeys.user(user.id))
        if (userRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error: actionRateLimit } = await checkActionRateLimit(RedisKeys.rateLimitAction("DELETE",user.id))
        if (actionRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
    
        const { error: deleteApplicationError } = await supabaseServer 
            .from('applications')
            .delete()
            .eq('application_id', applicationId)
            .eq('user_id', user!.id)
    
        if (deleteApplicationError) {
            console.log('Server error in deleting application: ', deleteApplicationError)
            return errorActionResponse({message: "Failed to delete application",})
        }

        const keysToDelete = [
            RedisKeys.applicationCache(user.id, applicationId),
            RedisKeys.statsByUser(user.id),
            RedisKeys.allApplicationsByStatus(user.id),
            RedisKeys.recentApplicationsByUser(user.id)
        ]

        await Promise.all(keysToDelete.map(key => redis?.del(key)))

        revalidatePath("/applications")
        return successActionResponse({message: "Success in deleting application"})

    } catch (err) {
        console.log('Server error in deleting application: ', err)
        return errorActionResponse({message: "Failed to delete application"})
    }
}

/**
 * Permanently deletes the currently authenticated user's account.
 *
 * Deletes via Supabase admin first; only signs out and redirects to `/login`
 * if deletion succeeds. On failure, the user stays signed in with an intact
 * account so they can retry. Assumes confirmation ("are you sure?") already
 * happened client-side.
 *
 * @returns A {@link ServerActionResponse}:
 *   - `{ success: false }` — Supabase admin delete failed, or an unexpected
 *     exception was thrown (e.g. unauthenticated user).
 *   - On success: no return — signs out and redirects to `/login` (see `@throws`).
 *
 * @throws Redirects via Next.js `redirect()` on success, which throws internally
 * to halt rendering — expected control flow, only reached after a confirmed delete.
 */
export async function deleteUserAccount() {

    try {

        const supabaseServer = await createSupabaseServerClient()

        const user =  await requireUser(supabaseServer)

        const { error: userRateLimit } = await checkUserRateLimit(RedisKeys.user(user.id))
        if (userRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error: actionRateLimit } = await checkActionRateLimit(RedisKeys.rateLimitAction("DELETE_ACCOUNT",user.id))
        if (actionRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})

        await supabaseServer.auth.signOut()
        const supabaseAdmin = createSupabaseServerAdminClient()
        const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id)

        if (error) {
            console.log('Error in deleting user account: ', error)
            return errorActionResponse({message: "Failed in deleting user account."})
        }

        return successActionResponse({message: "Success in deleting user account"})

    } catch(err) {
        console.log('Error in deleting user account: ', err)
    }

    redirect('/login')
}

/**
 * Deletes all job applications belonging to the current user.
 *
 * Deletes every row in `applications` matching `user_id` — an all-or-nothing
 * bulk delete, no additional filtering.
 *
 * @returns A {@link ServerActionResponse}:
 *   - `{ success: false }` — Supabase delete failed, or an unexpected
 *     exception was thrown (e.g. unauthenticated user).
 *   - `{ success: true }` — delete ran without error, even if zero rows
 *     matched (i.e. user had no applications).
 *
 * @remarks
 * - No row count returned — can't tell "deleted 12" from "had 0 to delete."
 *   Chain `.select()` if that distinction matters later.
 * - No `revalidatePath('/applications')` — caller must refresh manually.
 * - No idempotency key — safe since re-deleting an empty set is a no-op.
 */
export async function deleteAllApplications(): Promise<ServerActionResponse> {

    try {

        const supabaseServer = await createSupabaseServerClient()
        
        const user = await requireUser(supabaseServer)
        
        const { error: userRateLimit } = await checkUserRateLimit(RedisKeys.user(user.id))
        if (userRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error: actionRateLimit } = await checkActionRateLimit(RedisKeys.rateLimitAction("DELETE_ALL_APP",user.id))
        if (actionRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error } = await supabaseServer
            .from('applications')
            .delete()
            .eq('user_id', user!.id)
            
        if (error) {
            console.log('Server error - In deleting all applications', error)
            return errorActionResponse({message: "Failed to delete all application"})
        }

        const keysToDelete = [
            RedisKeys.statsByUser(user.id),
            RedisKeys.allApplicationsByStatus(user.id),
            RedisKeys.recentApplicationsByUser(user.id)
        ]

        await Promise.all(keysToDelete.map(key => invalidateCache(key)))

        return successActionResponse({message: "Success in deleting all applications"})

    } catch (err) {
        console.log('Error in deleting all applications: ', err)
        return errorActionResponse({message: "Failed to delete all application"})
    }
}

/**
 * Adds a new job application for the currently authenticated user.
 *
 * Validates form data against `applicationFormSchema`, then inserts it into
 * the `applications` table.
 *
 * Idempotent per `idempotencyKey`: a reused key skips the insert and returns
 * `{ success: true, type: "DUPLICATE_REQUEST" }` instead, assuming the
 * original request already succeeded.
 *
 * @param idempotencyKey - Scopes this request for idempotency (per user).
 * @param application - Raw form data (job info, status, recruiter contact,
 *   notes). Invalid data returns an error without writing anything.
 *
 * @returns A {@link ServerActionResponse}:
 *   - `{ success: true, type: "DUPLICATE_REQUEST" }` — replay, no row inserted.
 *   - `{ success: false }` — validation failed, Supabase insert failed, or an
 *     unexpected exception was thrown (same generic message for all three —
 *     see `@remarks`).
 *   - `{ success: true }` — row inserted, no `type` (distinguishes fresh
 *     insert from a replay).
 *
 * @remarks
 * - No `revalidatePath('/applications')` — caller must refresh manually.
 * - Validation, DB, and unexpected-exception failures aren't distinguished
 *   by `type` — add one if callers need to react differently.
 */
export async function addNewApplication(
    idempotencyKey: string, 
    application: ApplicationFormType
): Promise<ServerActionResponse> {
    
    try {

        const supabaseServer = await createSupabaseServerClient()

        const user = await requireUser(supabaseServer)

        // Rate Limit
        const { error: userRateLimit } = await checkUserRateLimit(RedisKeys.user(user.id))
        if (userRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error: actionRateLimit } = await checkActionRateLimit(RedisKeys.rateLimitAction("ADD_APPLICATION",user.id))
        if (actionRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})

        // Check if idempotency exist
        const idempotency = await claimedIdempotencyKey(idempotencyKey, user.id)
        if (idempotency.blocked)  {
            console.log("Request already exist.")
            return successActionResponse({message: "Idempotency-Blocked", type: "DUPLICATE_REQUEST"})
        }

        // Adding of application
        const parsedApplication = applicationFormSchema.safeParse(application)

        if (!parsedApplication.success) {
            console.log("Validation failed:", parsedApplication.error.flatten())
            return errorActionResponse({message: "Invalid application data"})
        }

        const { jobInformationForm, applicationStatusForm, recruiterContactForm, notes} = parsedApplication.data

        const { error: addApplicationError} = await supabaseServer
            .from("applications")
            .insert({
            company: jobInformationForm.company,
            position: jobInformationForm.position,
            info: notes,
            status: applicationStatusForm.status,
            job_url: jobInformationForm.job_url,
            salary_range: jobInformationForm.salary_range,
            employment_type: jobInformationForm.employment_type,
            date_applied: applicationStatusForm.date_applied,
            followup_date: applicationStatusForm.followup_date,
            recruit_name: recruiterContactForm.recruit_name,
            recruit_email: recruiterContactForm.recruit_email,
            job_source: recruiterContactForm.job_source,
            location: jobInformationForm.location,
            referral: recruiterContactForm.referral
        })
        
        if (addApplicationError) {
            console.log('Error in adding new application: ', addApplicationError)
            return errorActionResponse({message: "Failed to add new application"})
        }

        const keysToDelete = [
            RedisKeys.statsByUser(user.id),
            RedisKeys.allApplicationsByStatus(user.id),
            RedisKeys.recentApplicationsByUser(user.id)
        ]

        await Promise.all(keysToDelete.map(key => invalidateCache(key)))

        return successActionResponse({message: "Success to add new application"})

    } catch(err) {
        console.log('Error in adding new application: ', err)
        return errorActionResponse({message: "Failed to add new application"})
    }
}

/**
 * Updates an existing job application belonging to the current user.
 *
 * Validates the update payload against `applicationUpdateSchema`, then applies
 * it via Supabase, scoped to both `application_id` and `user_id` so a caller
 * can't update another user's application even if RLS is misconfigured.
 *
 * Idempotent per `idempotencyKey`: a reused key skips the update and returns
 * `{ success: true, type: "DUPLICATE_REQUEST" }` instead, assuming the
 * original request already succeeded.
 *
 * @param idempotencyKey - Scopes this request for idempotency (per user).
 * @param applicationId - The `application_id` to update, combined with the
 *   caller's `user_id` in the query.
 * @param updates - Partial fields to update. Invalid data returns an error
 *   without writing anything.
 *
 * @returns A {@link ServerActionResponse}:
 *   - `{ success: true, type: "DUPLICATE_REQUEST" }` — replay, no write performed.
 *   - `{ success: false }` — validation failed, Supabase update failed, or an
 *     unexpected exception was thrown (same generic message for all three —
 *     see `@remarks`).
 *   - `{ success: true }` — update applied, `/applications` revalidated.
 *
 * @remarks
 * - Validation, DB, and unexpected-exception failures aren't distinguished
 *   by `type` — add one if callers need to react differently.
 * - No `redirect()` — navigation after success is left to the client.
 */
export async function updateApplication(
    idempotencyKey: string,
    applicationId: string,
    updates: Partial<Application>
): Promise<ServerActionResponse> {

    try {
        const supabaseServer = await createSupabaseServerClient()
    
        const user = await requireUser(supabaseServer)

        const { error: userRateLimit } = await checkUserRateLimit(RedisKeys.user(user.id))
        if (userRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})
        
        const { error: actionRateLimit } = await checkActionRateLimit(RedisKeys.rateLimitAction("UPDATE_APPLICATION",user.id))
        if (actionRateLimit) errorActionResponse({message: "Too many request", type: "RATELIMIT_EXCEED"})

        // Check if idempotency exist
        const idempotency = await claimedIdempotencyKey(idempotencyKey, user.id)
        if (idempotency.blocked)  {
            console.log("Request already exist.")
            return successActionResponse({message: "Idempotency-Blocked", type: "DUPLICATE_REQUEST"})
        }

        const parsedUpdates = applicationUpdateSchema.safeParse(updates)

        if (!parsedUpdates.success) {
            console.log("Validation failed:", parsedUpdates.error.flatten())
            return errorActionResponse({message: "Invalid application data"})
        }

        const { error: updateError} = await supabaseServer
            .from('applications')
            .update(parsedUpdates.data) 
            .eq('application_id', applicationId)
            .eq("user_id",user!.id)
            .select() 
        
        if (updateError) {
            console.log('Error in updatin Application: ', updateError)
            return errorActionResponse({message: "Error in updating application"})
        }

        const keysToDelete = [
            RedisKeys.applicationCache(user.id, applicationId),
            RedisKeys.statsByUser(user.id),
            RedisKeys.allApplicationsByStatus(user.id),
            RedisKeys.recentApplicationsByUser(user.id)
        ]

        await Promise.all(keysToDelete.map(key => invalidateCache(key)))

        revalidatePath('/applications')
        return successActionResponse({message: "Success in updating application"})
            
    } catch (err) {
        console.log('Error in updating application: ',err)
        return errorActionResponse({message: "Error in updating application"})
    }
}
