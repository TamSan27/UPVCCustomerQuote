import { ZodError } from "zod";

export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ZodError) return Response.json({ error: e.issues.map((i) => i.message).join(", ") }, { status: 400 });
    if (e instanceof SyntaxError) return Response.json({ error: "Invalid JSON" }, { status: 400 });
    console.error(e);
    return Response.json({ error: "Server error. Is the database running? (npm run dev starts it)" }, { status: 500 });
  }
}
