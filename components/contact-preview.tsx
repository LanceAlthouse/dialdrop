"use client";

import * as React from "react";
import {
  MailIcon,
  PhoneIcon,
  GlobeIcon,
  MapPinIcon,
  StickyNoteIcon,
} from "lucide-react";

import { initials, type Contact } from "@/lib/contact";
import { Card } from "@/components/ui/card";

interface ContactPreviewProps {
  contact: Contact;
}

function PreviewRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="text-sm break-words whitespace-pre-line">{value}</p>
      </div>
    </div>
  );
}

export function ContactPreview({ contact }: ContactPreviewProps) {
  const phones = contact.phones.filter((p) => p.number.trim());
  const emails = contact.emails.filter((e) => e.address.trim());
  const address = [
    contact.street.trim(),
    [contact.city.trim(), contact.region.trim(), contact.postalCode.trim()]
      .filter(Boolean)
      .join(", "),
    contact.country.trim(),
  ].filter(Boolean);
  const hasAnything =
    contact.name.trim() ||
    contact.company.trim() ||
    contact.jobTitle.trim() ||
    phones.length > 0 ||
    emails.length > 0 ||
    address.length > 0 ||
    contact.website.trim() ||
    contact.note.trim();

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center gap-4">
        <div className="bg-primary text-primary-foreground flex size-14 shrink-0 items-center justify-center rounded-full text-lg font-semibold">
          {initials(contact)}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold">
            {contact.name.trim() || "Your Name"}
          </h2>
          {(contact.jobTitle.trim() || contact.company.trim()) && (
            <p className="text-muted-foreground truncate text-sm">
              {[contact.jobTitle.trim(), contact.company.trim()]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
      </div>

      {hasAnything ? (
        <div className="grid gap-3">
          {phones.map((phone) => (
            <PreviewRow
              key={phone.id}
              icon={PhoneIcon}
              label={phone.label.trim() || "Phone"}
              value={phone.number.trim()}
            />
          ))}
          {emails.map((email) => (
            <PreviewRow
              key={email.id}
              icon={MailIcon}
              label={email.label.trim() || "Email"}
              value={email.address.trim()}
            />
          ))}
          {address.length > 0 && (
            <PreviewRow
              icon={MapPinIcon}
              label="Address"
              value={address.join("\n")}
            />
          )}
          {contact.website.trim() && (
            <PreviewRow
              icon={GlobeIcon}
              label="Website"
              value={contact.website.trim()}
            />
          )}
          {contact.note.trim() && (
            <PreviewRow
              icon={StickyNoteIcon}
              label="Notes"
              value={contact.note.trim()}
            />
          )}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          Start typing on the left — this card previews exactly what the scanner
          will receive.
        </p>
      )}
    </Card>
  );
}
