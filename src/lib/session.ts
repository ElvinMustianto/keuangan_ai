import { auth } from "./auth";

export async function getUserId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return parseInt((session.user as { id: string }).id);
}
