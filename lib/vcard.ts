import type { Contact } from "@/lib/contact";

/**
 * vCard 3.0 generation (RFC 2426), fully client-side.
 *
 * Escaping: backslash-escape `\`, `;`, `,` and newlines (`\n`).
 * Lines are joined with CRLF as the format requires.
 */
function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

function escapeVCardParam(value: string): string {
  return value.replace(/[,;:]/g, (ch) => `\\${ch}`);
}

function typeParam(label: string, fallback: string): string {
  const v = label.trim();
  return v ? `;TYPE=${escapeVCardParam(v)}` : `;TYPE=${fallback}`;
}

export function buildVCard(contact: Contact): string {
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0"];

  const name = contact.name.trim();
  if (name) {
    const cut = name.lastIndexOf(" ");
    const last = cut > 0 ? name.slice(cut + 1) : name;
    const first = cut > 0 ? name.slice(0, cut) : "";
    lines.push(`N:${escapeVCardValue(last)};${escapeVCardValue(first)};;;`);
    lines.push(`FN:${escapeVCardValue(name)}`);
  }

  const company = contact.company.trim();
  if (company) lines.push(`ORG:${escapeVCardValue(company)}`);

  const jobTitle = contact.jobTitle.trim();
  if (jobTitle) lines.push(`TITLE:${escapeVCardValue(jobTitle)}`);

  for (const phone of contact.phones) {
    const number = phone.number.trim();
    if (!number) continue;
    lines.push(
      `TEL${typeParam(phone.label, "CELL")}:${escapeVCardValue(number)}`,
    );
  }

  for (const email of contact.emails) {
    const address = email.address.trim();
    if (!address) continue;
    lines.push(
      `EMAIL${typeParam(email.label, "INTERNET")}:${escapeVCardValue(address)}`,
    );
  }

  const website = contact.website.trim();
  if (website) {
    const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
    lines.push(`URL:${escapeVCardValue(url)}`);
  }

  const adrParts = [
    contact.street,
    contact.city,
    contact.region,
    contact.postalCode,
    contact.country,
  ]
    .map((v) => v.trim())
    .map(escapeVCardValue);
  if (adrParts.some(Boolean)) {
    // ADR structured value: extended;PO-box;street;city;region;postal;country
    lines.push(`ADR;TYPE=POSTAL:;;${adrParts.join(";")}`);
  }

  const note = contact.note.trim();
  if (note) lines.push(`NOTE:${escapeVCardValue(note)}`);

  lines.push("END:VCARD");

  return lines.join("\r\n");
}

/** Create a downloadable .vcf Blob URL. Caller must revokeObjectURL when done. */
export function vCardBlobUrl(contact: Contact): string {
  const blob = new Blob([buildVCard(contact)], {
    type: "text/vcard;charset=utf-8",
  });
  return URL.createObjectURL(blob);
}
