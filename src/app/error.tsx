
'use client'

import IconComponent from "@/components/IconComponent."
import { useRouter } from "next/navigation"

export default function ErrorBoundary({
    error,
}: {
    error: Error & { digest?: string }
}) {

    console.log("Error: ", error)

    const router = useRouter()

    return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-y-4 p-8 bg-slate-50">
            <IconComponent icon={"/paper-plane.svg"} size={50}/>
            <h1 className="font-bold text-3xl"> The content is unavailable right now </h1>
            <p className="text-md text-gray"> Sorry something went wrong in our side. Please try again later </p>
            <button
                onClick={() => router.back()}
                className="px-6 py-2 bg-gradient-blue text-white rounded-lg cursor-pointer"
            >
               Go Back
            </button>
        </div>
    )
}