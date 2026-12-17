export interface PhoneEntry {
  id: string;
  label: string;
  number: string;
}

export interface EmailEntry {
  id: string;
  label: string;
  address: string;
}

export interface Contact {
  name: string;
  company: string;
  jobTitle: string;
  phones: PhoneEntry[];
  emails: EmailEntry[];
  website: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  note: string;
}

let idCounter = 0;

export function newId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter}`;
}

export function emptyPhone(): PhoneEntry {
  return { id: newId(), label: "", number: "" };
}

export function emptyEmail(): EmailEntry {
  return { id: newId(), label: "", address: "" };
}

export function emptyContact(): Contact {
  return {
    name: "",
    company: "",
    jobTitle: "",
    phones: [emptyPhone()],
    emails: [emptyEmail()],
    website: "",
    street: "",
    city: "",
    region: "",
    postalCode: "",
    country: "",
    note: "",
  };
}

export function trimmed(contact: Contact): Contact {
  const t = (v: string) => v.trim();
  return {
    ...contact,
    name: t(contact.name),
    company: t(contact.company),
    jobTitle: t(contact.jobTitle),
    phones: contact.phones
      .map((p) => ({ ...p, label: t(p.label), number: t(p.number) }))
      .filter((p) => p.number || p.label),
    emails: contact.emails
      .map((e) => ({ ...e, label: t(e.label), address: t(e.address) }))
      .filter((e) => e.address || e.label),
    website: t(contact.website),
    street: t(contact.street),
    city: t(contact.city),
    region: t(contact.region),
    postalCode: t(contact.postalCode),
    country: t(contact.country),
    note: t(contact.note),
  };
}

export function hasContent(contact: Contact): boolean {
  const c = trimmed(contact);
  return Boolean(
    c.name ||
    c.company ||
    c.jobTitle ||
    c.website ||
    c.street ||
    c.city ||
    c.region ||
    c.postalCode ||
    c.country ||
    c.note ||
    c.phones.some((p) => p.number || p.label) ||
    c.emails.some((e) => e.address || e.label),
  );
}

export function initials(contact: Contact): string {
  const parts = contact.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function addressLines(contact: Contact): string[] {
  const lines: string[] = [];
  const street = contact.street.trim();
  if (street) lines.push(street);
  const cityLine = [
    contact.city.trim(),
    contact.region.trim(),
    contact.postalCode.trim(),
  ]
    .filter(Boolean)
    .join(" ");
  if (cityLine) lines.push(cityLine);
  const country = contact.country.trim();
  if (country) lines.push(country);
  return lines;
}

export function addressOneLine(contact: Contact): string {
  return addressLines(contact).join(", ");
}

export function slugifyName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "contact";
}
