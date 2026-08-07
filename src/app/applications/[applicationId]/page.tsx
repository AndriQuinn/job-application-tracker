
import { getApplicationInfo } from "@/lib/actions"
import { ApplicationInfo } from "./ApplicationInfo"
import { Application } from "@/types"

export default async function Page({ params }: { params: Promise<{ applicationId: string }>}) {

    const { applicationId } = await params
    const result = await getApplicationInfo(applicationId)
    // console.log("Received: ", applicationId)
    // console.log("Info: ", result)

    return (
        <ApplicationInfo application={result as Application}/>
    )
}
