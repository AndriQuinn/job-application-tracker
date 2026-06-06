import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { jwtVerify } from 'jose'

export async function middleware(req: NextRequest) {

    const token = req.cookies.get('token')?.value
    const secret = new TextEncoder().encode(process.env.JWT_SECRET)

    if (!token) {
      return NextResponse.redirect(new URL('/auth', req.url))
    }

    try {
      await jwtVerify(token, secret)
      return NextResponse.next()  // ← allow through
    } catch {
      return NextResponse.redirect(new URL('/auth', req.url))
    }
}   

// which routes to protect
export const config = {
  matcher: ['/dashboard/:path*']  // ← only protect dashboard routes
}
