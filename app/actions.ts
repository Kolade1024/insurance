"use server";

import { after } from "next/server";
import { publicAgents } from "@/lib/agents";
import { getContent, liveOptions } from "@/lib/content";
import { removeUpload, saveUpload } from "@/lib/uploads";
import { cvType } from "@/lib/cv-type";
import { CV_MAX_BYTES, kinds, validate, type Kind } from "@/lib/forms";
import { overLimit } from "@/lib/limits";
import { mailReady } from "@/lib/mail";
import { helpsIn } from "@/lib/profiles";
import { findByKey, save, sendEmails } from "@/lib/submissions";

export type FormResult =
  | { status: "sent"; reference: string; mailed: boolean }
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "failed" | "limited" };

/** Receives all five public forms. */
export async function submitForm(kind: Kind, submissionKey: string, seconds: number, form: FormData): Promise<FormResult> {
  if (!kinds.includes(kind) || !/^[0-9a-f-]{36}$/.test(String(submissionKey)) || !(form instanceof FormData)) return { status: "failed" };

  // Only agents licensed where this person lives can be asked for.
  const agents = kind === "agent-request" ? helpsIn(await publicAgents(), String(form.get("country")), String(form.get("region"))) : [];
  const { errors, clean } = validate(kind, form, { ...liveOptions(await getContent()), agent: agents.map((a) => ({ value: String(a.id), label: a.name })) });
  if (errors.agent) errors.agent = "This agent can't take requests from there. Choose another, or no preference.";
  const asked = agents.find((a) => String(a.id) === clean.answers.agent);
  // Keeps the name too, so the request still makes sense if the agent leaves.
  if (asked) Object.assign(clean.answers, { agent: asked.name, agentId: String(asked.id) });

  let cv: { bytes: Uint8Array; name: string; type: NonNullable<ReturnType<typeof cvType>> } | null = null;
  if (kind === "job-application") {
    const file = form.get("cv");
    if (!(file instanceof File) || !file.size) errors.cv = "Attach your CV.";
    else if (file.size > CV_MAX_BYTES) errors.cv = "This file is over 5 MB. Choose a smaller one.";
    else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = cvType(file.name, bytes);
      if (type) cv = { bytes, type, name: file.name.replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(-120) };
      else errors.cv = "Choose a PDF or Word file.";
    }
  }
  if (Object.keys(errors).length) return { status: "invalid", errors };

  // Bots fill the hidden field, or answer faster than anyone can read. A person caught by mistake sees an error and can retry.
  // Checked last, so pressing Send early on an unfinished form still shows what is missing.
  if (form.get("company_site") || !(Number(seconds) >= 3)) return { status: "failed" };

  let stored: string | null = null;
  try {
    const earlier = await findByKey(submissionKey);
    if (earlier) return { status: "sent", reference: earlier, mailed: mailReady() };
    if (await overLimit("form")) return { status: "limited" };

    if (cv) stored = await saveUpload(cv.bytes);
    const { reference, job } = await save(kind, submissionKey, clean, cv && stored ? { file: stored, name: cv.name, type: cv.type } : null);
    // The request is saved by now, so a slow or broken mail server can't lose it.
    if (job) after(() => sendEmails(job));
    else if (stored) await removeUpload(stored);
    return { status: "sent", reference, mailed: mailReady() };
  } catch (error) {
    if (stored) await removeUpload(stored);
    console.error("Form could not be saved:", (error as Error).message);
    return { status: "failed" };
  }
}
