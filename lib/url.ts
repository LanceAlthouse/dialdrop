import {
  emptyContact,
  emptyEmail,
  emptyPhone,
  type Contact,
  type EmailEntry,
  type PhoneEntry,
} from "@/lib/contact";

/**
 * Serialize a contact into URL query params so a configured profile is
 * shareable and restorable via a plain link — still 100% static.
 *
 *   ?n=Jane&c=Acme&t=Engineer&pn=5551234567&pl=Mobile&pn=5559876543&pl=Home
 *    &em=jane@acme.com&el=Work&w=acme.com&sa=1+Main+St&ci=Springfield
 *    &st=IL&zp=62701&co=USA&no=Met+at+ conference
 *
 * Repeated `pn`/`pl` and `em`/`el` params pair up by position (a label is
 * optional and may be an empty string).
 */
export function contactToParams(contact: Contact): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string) => {
    const v = value.trim();
    if (v) params.set(key, v);
  };

  set("n", contact.name);
  set("c", contact.company);
  set("t", contact.jobTitle);

  for (const phone of contact.phones) {
    const number = phone.number.trim();
    const label = phone.label.trim();
    if (!number && !label) continue;
    params.append("pn", number);
    params.append("pl", label);
  }

  for (const email of contact.emails) {
    const address = email.address.trim();
    const label = email.label.trim();
    if (!address && !label) continue;
    params.append("em", address);
    params.append("el", label);
  }

  set("w", contact.website);
  set("sa", contact.street);
  set("ci", contact.city);
  set("st", contact.region);
  set("zp", contact.postalCode);
  set("co", contact.country);
  set("no", contact.note);

  return params;
}

export function buildShareUrl(contact: Contact): string {
  if (typeof window === "undefined") return "";
  const params = contactToParams(contact);
  const query = params.toString();
  const { origin, pathname } = window.location;
  return query ? `${origin}${pathname}?${query}` : `${origin}${pathname}`;
}

function pairLists<T>(
  values: string[],
  labels: string[],
  make: (value: string, label: string) => T,
): T[] {
  const count = Math.max(values.length, labels.length);
  const entries: T[] = [];
  for (let i = 0; i < count; i++) {
    entries.push(make(values[i] ?? "", labels[i] ?? ""));
  }
  return entries;
}

/** Rebuild a contact from URL query params. Returns null when nothing found. */
export function contactFromParams(params: URLSearchParams): Contact | null {
  const get = (key: string) => params.get(key)?.trim() ?? "";

  const phonesRaw = params.getAll("pn");
  const phoneLabels = params.getAll("pl");
  const emailsRaw = params.getAll("em");
  const emailLabels = params.getAll("el");

  const hasAnything =
    get("n") ||
    get("c") ||
    get("t") ||
    get("w") ||
    get("sa") ||
    get("ci") ||
    get("st") ||
    get("zp") ||
    get("co") ||
    get("no") ||
    phonesRaw.length > 0 ||
    emailsRaw.length > 0;

  if (!hasAnything) return null;

  const phones: PhoneEntry[] = pairLists(
    phonesRaw,
    phoneLabels,
    (number, label) => ({ ...emptyPhone(), number, label }),
  ).filter((p) => p.number || p.label);

  const emails: EmailEntry[] = pairLists(
    emailsRaw,
    emailLabels,
    (address, label) => ({ ...emptyEmail(), address, label }),
  ).filter((e) => e.address || e.label);

  return {
    ...emptyContact(),
    name: get("n"),
    company: get("c"),
    jobTitle: get("t"),
    phones: phones.length > 0 ? phones : [emptyPhone()],
    emails: emails.length > 0 ? emails : [emptyEmail()],
    website: get("w"),
    street: get("sa"),
    city: get("ci"),
    region: get("st"),
    postalCode: get("zp"),
    country: get("co"),
    note: get("no"),
  };
}

export function contactFromLocation(): Contact | null {
  if (typeof window === "undefined") return null;
  return contactFromParams(new URLSearchParams(window.location.search));
}
