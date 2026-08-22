import { requireUser } from "@/lib/auth"
import { checkAIRateLimit, checkUserRateLimit } from "@/lib/redis/ratelimit"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { successResponse, errorResponse } from "@/lib/utils/response"
import { NextResponse } from "next/server"
import { coverLetterSchema } from "@/lib/schemas/coverLetter"
import { RedisKeys } from "@/lib/redis/redisKey"

const ALLOWED_ORIGIN =  process.env.NEXT_PUBLIC_ALLOWED_ORIGIN 

export async function POST(req: Request) {

    const headers = req.headers.get("origin")
    if (headers !== ALLOWED_ORIGIN) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    try {

        const supabaseServer = await createSupabaseServerClient()
        const user = await requireUser(supabaseServer)

        const { error: userRateLimitError } = await checkUserRateLimit(RedisKeys.user(user.id))
        if ( userRateLimitError) return Response.json(
            { error: "Request Limit Exceeded", content: null, type:"RATELIMIT_EXCEEDED"}, 
            { status: 429 }
        )

        const { error: aiRateLimitError } =  await checkAIRateLimit(RedisKeys.aiUsage(user.id))
        if (aiRateLimitError) return Response.json(
            { error: "Request Limit Exceeded", content: null, type:"RATELIMIT_EXCEEDED"}, 
            { status: 429 }
        )

        const { data, fullName } = await req.json()

        const parsedData = coverLetterSchema.safeParse(data)

        if (!parsedData.success) {
            console.log("Validation failed:", parsedData.error.flatten())
            return Response.json(
                { error: "Invalid input", content: null, type:"INVALID_INPUT"}, 
                { status: 400 }
            )
        }

        const prompt = `You are a professional cover letter writer. Write a compelling, personalized cover letter for the following job application.

            Job Details:
            - Company: ${parsedData.data.company}
            - Role: ${parsedData.data.position}
            - Tone: ${parsedData.data.tone}

            Applicant Details:
            - Full name: ${fullName}
            - About: ${parsedData.data.aboutUser}


            Instructions:
            - Write in plain text only — no markdown, no asterisks, no bullet points, no headers
            - Use proper paragraph breaks with a single blank line between each paragraph
            - Structure exactly as follows:
            1. Salutation: "Dear Hiring Manager,"
            2. Opening paragraph — mention the exact role and company by name
            3. Two body paragraphs — connect the applicant's experience to what the company does or values
            4. Closing paragraph — include a clear call to action
            5. Sign-off: "Sincerely," followed by a blank line then the applicant's full name
            - Use the applicant's actual full name in the sign-off — never use "Your Name" or any placeholder
            - Keep it between 250–350 words — concise and focused
            - Do not include a date, address block, or subject line
            - Do not add any commentary before or after the letter — output the letter only
        `

        const MODELS = [
            "gemini-3.1-flash-lite", 
            "gemini-2.5-flash-lite",      
            "gemini-3-flash-preview",     
            "gemini-2.5-flash"
        ]

        for (const model of MODELS) {
            const response = await fetchGeminiApi(model, prompt)
            if (response.ok) return Response.json(response, {status: 201})
            continue
        }

        return Response.json(
            { error: "Server Error", content: null, type:"SERVER_ERROR"}, 
            { status: 500 }
        )
        

    } catch (err) { 
        console.log("Error in gemini api", err)
        return Response.json(
            { error: "Unauthorized", content: null, type:"AUTH"}, 
            { status: 401 }
        )
    }
}


async function fetchGeminiApi(model: string, prompt: string) {

    try {

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt}] }] })
            }
        )

        if (!response.ok) return errorResponse('Server error in gemini api - ', response.status)
        
        const data = await response.json()
        const coverLetter = data.candidates[0].content.parts[0].text 

        return successResponse(coverLetter, response.status)

    } catch (error) {
        console.log('Network error: ', error)
        return errorResponse('Network error', 0)
    }
}


export async function OPTIONS() {
    return new NextResponse(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN ?? "",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
    })
}