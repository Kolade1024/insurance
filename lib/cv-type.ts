export type CvType = "pdf" | "docx" | "doc";

/** Judges a CV by its contents as well as its name, so a renamed file is refused. */
export function cvType(fileName: string, bytes: Uint8Array): CvType | null {
  const extension = fileName.toLowerCase().split(".").pop();
  const starts = (...signature: number[]) => signature.every((b, i) => bytes[i] === b);
  if (extension === "pdf" && starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "pdf";
  if (extension === "doc" && starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)) return "doc";
  if (extension === "docx" && starts(0x50, 0x4b, 0x03, 0x04) && Buffer.from(bytes).includes("word/")) return "docx";
  return null;
}
