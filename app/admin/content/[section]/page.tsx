import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { findSection, savedContent } from "@/lib/content";
import { can } from "@/lib/roles";
import { ActionForm } from "../../../action-form";
import { restoreSection } from "../../actions";
import { AdminBar } from "../../parts";
import { Editor } from "./editor";

export default function Page({ params }: PageProps<"/admin/content/[section]">) {
  return (
    <Suspense fallback={<p className="admin-wait">Loading section</p>}>
      <EditSection params={params} />
    </Suspense>
  );
}

async function EditSection({ params }: Pick<PageProps<"/admin/content/[section]">, "params">) {
  const user = await requireUser("content");
  const section = findSection((await params).section);
  if (!section || (section.permission && !can(user.role, section.permission))) notFound();
  const saved = (await savedContent())[section.id];
  return (
    <>
      <AdminBar user={user} current="/admin/content" />
      <main className="admin-main admin-narrow">
        <Link href="/admin/content">All website text</Link>
        <h1>{section.label}</h1>
        {section.hint && <p>{section.hint}</p>}
        <Editor id={section.id} fields={section.fields} value={{ ...section.defaults, ...saved }} />
        {saved && section.group !== "Business" && (
          <div className="admin-card">
            <h2>Original wording</h2>
            <p>This removes your changes to this section.</p>
            <ActionForm action={restoreSection.bind(null, section.id)} submit="Go back to the original" busy="Restoring" look="outline" />
          </div>
        )}
      </main>
    </>
  );
}
