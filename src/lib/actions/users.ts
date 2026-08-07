
'use server';

import { deleteApplication } from "../dal";
import { revalidatePath } from 'next/cache'
import { createSupabaseServerAdminClient, createSupabaseServerClient } from "../supabase/server";
import { redirect } from 'next/navigation'
import { ApplicationFormType } from "@/app/add-application/type";
import { Application } from "@/types";

export async function deleteApplicationAction(applicationId: string) {
    const result = await deleteApplication(applicationId)
    revalidatePath('/applications')
}

export async function deleteUserAccount() {
    const supabaseServer = await createSupabaseServerClient()

    const { data: { user } } = await supabaseServer.auth.getUser()
    if (!user) return { error: 'Unauthenticated'}

    await supabaseServer.auth.signOut()
    const supabaseAdmin = createSupabaseServerAdminClient()
    const { error } = await supabaseAdmin.auth.admin.deleteUser(user.id)
    if (error) console.log('Error in deleting user account: ', error)
    
    redirect('/login')
}

export async function deleteAllApplications() {
    const supabase = await createSupabaseServerClient()

    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
        .from('applications')
        .delete()
        .eq('user_id', user!.id)
        
    if (error) console.log('Server error - In deleting all applications', error)
    console.log('Success')
}

export async function addNewApplication(application: ApplicationFormType) {

    const { jobInformationForm, applicationStatusForm, recruiterContactForm, notes} = application
    const supabaseServer = await createSupabaseServerClient()

    const {data, error} = await supabaseServer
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
    
    if (error) console.log('Error in adding new application: ', error)
}

export async function getApplicationInfo(applicationId: string): Promise<Application|null> {
    const supabaseServer = await createSupabaseServerClient()

    const { data, error } = await supabaseServer
    .from('applications')
    .select()
    .eq('application_id', applicationId)
    .single()

    if (error) {
        console.log('Error in getting application info: ', error)
        return null
    }
    return data
}

export async function updateApplication(applicationId: string, updates: Partial<Application>) {
    const supabaseServer = await createSupabaseServerClient()

    const {data, error} = await supabaseServer
        .from('applications')
        .update(updates) 
        .eq('application_id', applicationId)
        .select() 
    
    if (error) console.log('Error in updatin Application: ', error)
    console.log('Success', data)
    revalidatePath('/applications')
    redirect('/applications')
}

export async function countRecentAppliedApplications() {
    const supabaseServer = await createSupabaseServerClient()

    const {data,error } = await supabaseServer
        .rpc('count_recent_applied_applications')
}