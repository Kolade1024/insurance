import { allowed } from "@/lib/auth";
import { readUpload } from "@/lib/uploads";
import { find } from "@/lib/submissions";

export async function GET(_: Request, { params }: RouteContext<"/admin/cv/[id]">) {
  if (!(await allowed("requests"))) return new Response("Sign in first", { status: 401 });
  const { id } = await params;
  const row = /^\d{1,9}$/.test(id) ? await find(Number(id)) : null;
  if (!row?.cv_file) return new Response("Not found", { status: 404 });
  try {
    // Always a download, never shown in the browser under this site's address.
    return new Response(new Uint8Array(await readUpload(row.cv_file)), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${row.reference}-cv.${row.cv_type}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("The file is missing from the server", { status: 404 });
  }
}
