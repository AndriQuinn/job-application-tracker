import { NextResponse } from 'next/server'
import { auth } from "@/libs/auth"

export default auth((req) => {
  const pathname = req.nextUrl.pathname

  // Check if logged in, if it is redirect to app
  if (pathname === "/" || pathname === "/auth") {
    if (req.auth) return NextResponse.redirect(new URL('/dashboard', req.url)) 
  }

  // If not redirect to auth page
  else {
    if (!req.auth) return NextResponse.redirect(new URL('/auth', req.url))
    return NextResponse.next()
  }
}) 

// which routes to protect
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.[^/]*$).*)']
}

