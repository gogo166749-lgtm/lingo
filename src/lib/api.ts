import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return undefined;
  return {
    id: (session.user as any).id,
    name: session.user.name,
    email: session.user.email,
  } as { id: string; name?: string | null; email?: string | null };
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
