
import { getApplicationInfo } from "@/lib/dal"
import { ApplicationInfo } from "./ApplicationInfo"
import { Application } from "@/types"
import { z } from "zod";
import { notFound } from "next/navigation";

import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Traba: Application",
};

export default async function Page({ params }: { params: Promise<{ applicationId: string }>}) {

    const uuidSchema = z.uuid()

    const { applicationId } = await params

    if (!uuidSchema.safeParse(applicationId).success) notFound();

    const result = await getApplicationInfo(applicationId)

    return (
        <ApplicationInfo application={result as Application}/>
    )
}
