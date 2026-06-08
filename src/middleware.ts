import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(req: NextRequest) {

  const pathname = req.nextUrl.pathname
  const token = req.cookies.get('token')?.value
  const secret = new TextEncoder().encode(process.env.JWT_SECRET)

  // Check if logged in, if it is redirect to app
  if (pathname === "/" || pathname === "/auth") {
    if (token) return NextResponse.redirect(new URL('/dashboard', req.url)) 
  }

  // If not redirect to auth page
  else {
    if (!token) return NextResponse.redirect(new URL('/auth', req.url))
  
    try {
      await jwtVerify(token, secret)
      return NextResponse.next() 
    } catch {
      return NextResponse.redirect(new URL('/', req.url))
    }  

  }
}   

// which routes to protect
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|auth|.*\\.[^/]*$).*)']
}
