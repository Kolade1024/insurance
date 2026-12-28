/** What an agent's public profile holds, and the checks it must pass. */
import { products } from "../app/products.ts";
import { isName } from "./forms.ts";

export type Profile = { name: string; bio: string; languages: string[]; helps: string[]; /** Id of an uploaded photo. */ photo: string | null };
export type PublicAgent = Profile & { id: number; places: { country: string; region: string }[] };

export const BIO_MAX = 600;
export const PHOTO_MAX_BYTES = 1024 * 1024;

export const isJpeg = (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

/** Clients go through the office, so links, email addresses and phone numbers are refused. */
const contactDetails = /https?:|www\.|\S@\S|\d[\d\s().-]{7,}\d/i;

export function cleanProfile(form: FormData): { profile: Omit<Profile, "photo">; error: string | null } {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
  };
  const name = text("name").replace(/\s+/g, " ");
  const bio = text("bio");
  const languages = [...new Set(text("languages").split(/[,\n]/).map((l) => l.trim()).filter(Boolean))];
  const chosen = form.getAll("helps");
  const helps = products.map((p) => p.slug).filter((slug) => chosen.includes(slug));
  const error = !isName(name)
    ? "Enter a name without links or symbols."
    : !bio
      ? "Write a short introduction."
      : bio.length > BIO_MAX
        ? `Keep the introduction under ${BIO_MAX} characters.`
        : contactDetails.test(bio)
          ? "Leave phone numbers, email addresses and links out of the introduction."
          : !languages.length
            ? "Enter at least one language."
            : languages.length > 8 || languages.some((l) => !/^[\p{L}\p{M}() '-]{2,30}$/u.test(l))
              ? "Enter up to 8 languages, separated by commas."
              : null;
  return { profile: { name, bio, languages, helps }, error };
}

export const helpsIn = (agents: PublicAgent[], country: string, region: string) => agents.filter((a) => a.places.some((p) => p.country === country && p.region === region));
