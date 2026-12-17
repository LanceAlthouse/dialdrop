import { addressLines, type Contact } from "@/lib/contact";

/** A plain-text version of the contact, for copy-to-clipboard sharing. */
export function contactToText(contact: Contact): string {
  const lines: string[] = [];

  const name = contact.name.trim();
  if (name) lines.push(name);

  const role = [contact.jobTitle.trim(), contact.company.trim()]
    .filter(Boolean)
    .join(" at ");
  if (role) lines.push(role);

  for (const phone of contact.phones) {
    const number = phone.number.trim();
    if (!number) continue;
    const label = phone.label.trim();
    lines.push(label ? `${label}: ${number}` : number);
  }

  for (const email of contact.emails) {
    const address = email.address.trim();
    if (!address) continue;
    const label = email.label.trim();
    lines.push(label ? `${label}: ${address}` : address);
  }

  for (const line of addressLines(contact)) {
    lines.push(line);
  }

  const website = contact.website.trim();
  if (website) lines.push(website);

  const note = contact.note.trim();
  if (note) {
    if (lines.length > 0) lines.push("");
    lines.push(note);
  }

  return lines.join("\n");
}

/** Clipboard write with a fallback for non-secure contexts. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
