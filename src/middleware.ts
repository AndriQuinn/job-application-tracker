import { NextRequest,NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(req: NextRequest) {

    const pathname = req.nextUrl.pathname
  
    let response = NextResponse.next({
        request: req
    })
  
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL! || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!) {
        console.error("Middleware error:")

        return new NextResponse(
            "Something went wrong",
            { status: 500 }
        )
    }
  
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll: () => req.cookies.getAll(),
                setAll: (cookiesToSet: { name: string; value: string; options?: object }[]) => {
                    // set on request
                    cookiesToSet.forEach(({ name, value }) =>
                        req.cookies.set(name, value)
                    )
                    // set on response
                    response = NextResponse.next({ request: req })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                }
            }
        }
    )
  
    const { data: { user } } = await supabase.auth.getUser()
  
    // Check if logged in. If it is, redirect to app
    if (pathname === "/" || pathname === "/login") {
        if (user) return NextResponse.redirect(new URL('/dashboard', req.url)) 
    }
  
    // If not redirect to login page
    else {
        if (!user) return NextResponse.redirect(new URL('/login', req.url))
        return response
    }
  
    return response 
}

// which routes to protect
export const config = {
    matcher: ['/((?!_next/static|_next/image|login/callback|.*\\.[^/]*$).*)']
}
