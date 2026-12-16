import { NextResponse } from "next/server";
import { getDb, hashPassword } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const newPassword = String(body.newPassword || "");

    if (!email || newPassword.length < 6) {
      return NextResponse.json(
        { error: "Valid email and a new password (min 6 characters) are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db.prepare("SELECT id, role FROM users WHERE email = ?").get(email) as
      | { id: number; role: string }
      | undefined;

    if (!user) {
      return NextResponse.json(
        { error: "No account found with that email address." },
        { status: 404 }
      );
    }

    // Staff accounts must contact an admin to reset passwords for security
    if (user.role === "admin" || user.role === "editor") {
      return NextResponse.json(
        { error: "Editorial staff passwords must be reset by a system administrator." },
        { status: 403 }
      );
    }

    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      hashPassword(newPassword),
      user.id
    );

    return NextResponse.json({
      ok: true,
      message: "Password updated. You can now sign in with your new password.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Password reset failed" },
      { status: 500 }
    );
  }
}
