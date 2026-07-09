
'use server';

import { deleteApplication } from "../dal";
import { revalidatePath } from 'next/cache'
import { createSupabaseServerAdminClient, createSupabaseServerClient } from "../supabase/server";
import { redirect } from 'next/navigation'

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