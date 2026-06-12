import { NextResponse } from 'next/server'
import { auth } from "@/lib/auth"

export default auth((req) => {
  const pathname = req.nextUrl.pathname

  // Check if logged in, if it is redirect to app
  if (pathname === "/" || pathname === "/login") {
    if (req.auth) return NextResponse.redirect(new URL('/dashboard', req.url)) 
  }

  // If not redirect to login page
  else {
    if (!req.auth) return NextResponse.redirect(new URL('/login', req.url))
    return NextResponse.next()
  }
}) 

// which routes to protect
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.[^/]*$).*)']
}

