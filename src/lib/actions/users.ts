
'use server';

import { deleteApplication } from "../dal";
import { revalidatePath } from 'next/cache'
import { createSupabaseServerAdminClient, createSupabaseServerClient } from "../supabase/server";
import { redirect } from 'next/navigation'
import { ApplicationFormType } from "@/app/add-application/type";

export async function deleteApplicationAction(applicationId: string) {
    await deleteApplication(applicationId)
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
          company: jobInformationForm.companyName,
          position: jobInformationForm.role,
          info: notes,
          status: applicationStatusForm.status,
          job_url: jobInformationForm.jobURL,
          salary_range: jobInformationForm.salaryRange,
          employment_type: jobInformationForm.employmentType,
          date_applied: applicationStatusForm.dateApplied,
          followup_date: applicationStatusForm.followUpDate,
          recruit_name: recruiterContactForm.name,
          recruit_email: recruiterContactForm.email,
          job_source: recruiterContactForm.source,
        })
    
    if (error) console.log('Error in adding new application: ', error)
}
