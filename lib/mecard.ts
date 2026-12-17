import { addressOneLine, type Contact } from "@/lib/contact";

/**
 * MECARD encoding for QR codes.
 *
 * Format: MECARD:N;TEL;EMAIL;ADR;ORG;TITLE;NOTE;URL;END:
 *
 * `N:` is spec-compliant `Last,First` (the separator comma stays raw; each
 * part is escaped individually). Phone numbers use the spec key `TEL:`.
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

  const name = contact.name.trim();
  if (name) {
    const cut = name.lastIndexOf(" ");
    if (cut > 0) {
      const first = name.slice(0, cut);
      const last = name.slice(cut + 1);
      fields.push(`N:${escapeMechardValue(last)},${escapeMechardValue(first)}`);
    } else {
      fields.push(`N:${escapeMechardValue(name)}`);
    }
  }

  for (const phone of contact.phones) {
    push("TEL", phone.number);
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
