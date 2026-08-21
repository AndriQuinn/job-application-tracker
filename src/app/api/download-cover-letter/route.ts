import { requireUser } from "@/lib/auth"
import { checkUserRateLimit } from "@/lib/redis/ratelimit"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { RedisKeys } from "@/lib/redis/redisKey"
import { Document, Packer, Paragraph, TextRun } from "docx"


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

        const { text } = await req.json()

        console.log("Received: ",text)

        const doc = new Document({
            sections: [{
                children: text.split("\n").map((line: string) => 
                    new Paragraph({ children: [new TextRun(line)] })
                ),
            }],
        })

        const buffer = await Packer.toBuffer(doc)

        return new Response(new Uint8Array(buffer), {
            status: 201,
            headers: {
                "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "Content-Disposition": 'attachment; filename="cover-letter.docx"',
            }
        })

    } catch (err) { 
        console.log(err)
        return Response.json(
            { error: "Unauthorized", content: null, type:"AUTH"}, 
            { status: 401 }
        )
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
