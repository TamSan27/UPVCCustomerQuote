import { cookies } from "next/headers";
import { handle } from "@/lib/api";
import { checkLogin, createSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth";

export const POST = (req: Request) =>
  handle(async () => {
    const body = await req.json();
    if (!checkLogin(body?.username, body?.password)) return Response.json({ error: "Wrong username or password" }, { status: 401 });
    // not "secure": the app is served over plain http on this computer
    (await cookies()).set(SESSION_COOKIE, createSession(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_SECONDS });
    return Response.json({ ok: true });
  });

export const DELETE = () =>
  handle(async () => {
    (await cookies()).delete(SESSION_COOKIE);
    return Response.json({ ok: true });
  });
