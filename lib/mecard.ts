import { addressOneLine, type Contact } from "@/lib/contact";

/**
 * MECARD encoding for QR codes.
 *
 * Format: MECARD:N;TN;EMAIL;ADR;ORG;TITLE;NOTE;URL;END:
 *
 * Escaping rules (per the MECARD spec used by iOS/Android contact importers):
 * a backslash escapes the next character; the special characters `:`, `;`,
 * `,` and `"` are backslash-escaped, and newlines become `\n`. Backslashes
 * themselves are escaped first.
 */
export function escapeMechardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/"/g, '\\"')
    .replace(/\r\n|\r|\n/g, "\\n");
}

/**
 * Build a MECARD string from a contact. Empty fields are skipped cleanly so
 * there are never dangling separators. Returns an empty string when the
 * contact has no encodable content at all.
 */
export function buildMechard(contact: Contact): string {
  const fields: string[] = [];

  const push = (key: string, value: string) => {
    const v = value.trim();
    if (v) fields.push(`${key}:${escapeMechardValue(v)}`);
  };

  push("N", contact.name);

  for (const phone of contact.phones) {
    push("TN", phone.number);
  }

  for (const email of contact.emails) {
    push("EMAIL", email.address);
  }

  push("ADR", addressOneLine(contact));
  push("ORG", contact.company);
  push("TITLE", contact.jobTitle);
  push("NOTE", contact.note);
  push("URL", contact.website);

  if (fields.length === 0) return "";

  return `MECARD:${fields.join(";")};END:`;
}
