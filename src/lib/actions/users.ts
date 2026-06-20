
'use server';

import { deleteApplication } from "../dal";
import { revalidatePath } from 'next/cache'

export async function deleteApplicationAction(applicationId: string) {
    await deleteApplication(applicationId)
    revalidatePath('/applications')
}
