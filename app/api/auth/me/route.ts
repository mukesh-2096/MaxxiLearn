import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE)?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Verify token
    const decoded = verifySessionToken(token);

    if (!decoded || !decoded.userId) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Connect to database and fetch user
    await connectToDatabase();
    const user = await User.findById(decoded.userId).select(
      "name email authProvider"
    );

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
        initials: user.name
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
      }
    });
  } catch (error) {
    console.error("Auth ME error:", error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
