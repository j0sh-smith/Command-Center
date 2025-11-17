import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import {
  isPublicRoute,
  redirectToSignIn,
  redirectToWelcome,
  redirectDashboard,
} from '@/utils/middleware.utils';
import { AuthenticatedNextRequest } from '@/types/middleware.types';
import { getToken } from 'next-auth/jwt';

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

export default auth(async (req: AuthenticatedNextRequest) => {
  try {
    const { nextUrl } = req;
    const isAuthenticated = !!req.auth?.user;
    const isValidPublicRoute = isPublicRoute(nextUrl.pathname);

    const token = await getToken({ req, secret: process.env.AUTH_SECRET })
    
    //const groupMemberships = token?.userDetails.memberOf
    const groupMemberships: any = token?.groups    
    
    for (const key in groupMemberships)
    {
      console.log(`Key: ${key}, Value: ${groupMemberships[key]}`)
    }

    if (isValidPublicRoute && isAuthenticated) {
      return redirectDashboard(nextUrl);
    }

    if (!isAuthenticated && !isValidPublicRoute) {
      return redirectToSignIn(nextUrl);
    }
    return NextResponse.next();
  } catch (error) {
    console.error('Error in middleware:', error);
    return redirectToSignIn(req.nextUrl);
  }
});
