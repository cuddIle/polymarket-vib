import { jwtVerify } from 'jose';
import { type NextRequest, NextResponse } from 'next/server';

const publicPaths = ['/login', '/register'];
const adminPaths = ['/admin'];

export async function middleware(request: NextRequest) {
	const token = request.cookies.get('auth-token')?.value;
	const path = request.nextUrl.pathname;

	// Allow auth pages only for non-authenticated users
	if (publicPaths.some((p) => path.startsWith(p))) {
		if (token) {
			try {
				const secret = new TextEncoder().encode(process.env.JWT_SECRET);
				await jwtVerify(token, secret);
				return NextResponse.redirect(new URL('/', request.url));
			} catch {
				// Invalid token, let them see auth pages
			}
		}
		return NextResponse.next();
	}

	// Everything else requires authentication
	if (!token) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	try {
		const secret = new TextEncoder().encode(process.env.JWT_SECRET);
		const { payload } = await jwtVerify(token, secret);

		// Admin route check
		if (adminPaths.some((p) => path.startsWith(p)) && !payload.isAdmin) {
			return NextResponse.redirect(new URL('/', request.url));
		}
	} catch {
		const response = NextResponse.redirect(new URL('/login', request.url));
		response.cookies.delete('auth-token');
		return response;
	}

	return NextResponse.next();
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
