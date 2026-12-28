import { photoOwner, publicAgents } from "@/lib/agents";
import { currentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { readUpload } from "@/lib/uploads";

/** Photos on the website are open to everyone. Others show only to that agent and to admins. */
export async function GET(_: Request, { params }: RouteContext<"/agent-photo/[id]">) {
  const { id } = await params;
  const missing = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[0-9a-f-]{36}$/.test(id)) return missing();
  const open = (await publicAgents()).some((a) => a.photo === id);
  if (!open) {
    const user = await currentUser();
    const owner = user && (await photoOwner(id));
    if (!owner || (owner !== user.id && !can(user.role, "people"))) return missing();
  }
  try {
    return new Response(new Uint8Array(await readUpload(id)), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": open ? "public, max-age=300" : "private, no-store" },
    });
  } catch {
    return missing();
  }
}
