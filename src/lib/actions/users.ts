

'use server';

import { deleteApplication,getAllApplicationsByStatus } from "../dal";
import { revalidatePath } from 'next/cache'

export async function deleteApplicationAction(userId: string, applicationId: string) {
    await deleteApplication(userId, applicationId)
    revalidatePath('/applications')
}

export async function getAllApplicationsAction(userId: string) {
    return await getAllApplicationsByStatus(userId)
}