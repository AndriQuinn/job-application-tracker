import { successResponse, errorResponse } from "@/lib/utils/response"

export async function POST(req: Request) {

    const {information} = await req.json()

    const prompt = `You are a professional cover letter writer. Write a compelling, personalized cover letter for the following job application.

        Job Details:
        - Company: ${information.company}
        - Role: ${information.role}
        - Tone: ${information.tone}

        Applicant Details:
        - Full name: ${information.fullName}
        - About: ${information.bullet}
        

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
        errorResponse('Server error in gemini'),
        {status: 500}
    )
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
