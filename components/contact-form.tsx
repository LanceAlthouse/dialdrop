"use client";

import * as React from "react";
import { PlusIcon, XIcon } from "lucide-react";

import {
  emptyEmail,
  emptyPhone,
  type Contact,
  type EmailEntry,
  type PhoneEntry,
} from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactFormProps {
  contact: Contact;
  onChange: (contact: Contact) => void;
}

function setField<K extends keyof Contact>(
  contact: Contact,
  key: K,
  value: Contact[K],
): Contact {
  return { ...contact, [key]: value };
}

export function ContactForm({ contact, onChange }: ContactFormProps) {
  const updatePhone = (id: string, patch: Partial<PhoneEntry>) => {
    onChange(
      setField(
        contact,
        "phones",
        contact.phones.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      ),
    );
  };

  const updateEmail = (id: string, patch: Partial<EmailEntry>) => {
    onChange(
      setField(
        contact,
        "emails",
        contact.emails.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      ),
    );
  };

  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Contact details"
    >
      <section className="grid gap-3">
        <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
          Identity
        </h2>
        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={contact.name}
              onChange={(e) =>
                onChange(setField(contact, "name", e.target.value))
              }
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={contact.company}
              onChange={(e) =>
                onChange(setField(contact, "company", e.target.value))
              }
              placeholder="Acme Inc."
              autoComplete="organization"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="jobTitle">Job title</Label>
            <Input
              id="jobTitle"
              value={contact.jobTitle}
              onChange={(e) =>
                onChange(setField(contact, "jobTitle", e.target.value))
              }
              placeholder="Software Engineer"
              autoComplete="organization-title"
            />
          </div>
        </div>
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
            Phones
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange(
                setField(contact, "phones", [...contact.phones, emptyPhone()]),
              )
            }
          >
            <PlusIcon /> Add phone
          </Button>
        </div>
        <div className="grid gap-2">
          {contact.phones.map((phone, index) => (
            <div key={phone.id} className="flex items-start gap-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,7rem)_1fr]">
                <Input
                  aria-label={`Phone ${index + 1} label`}
                  value={phone.label}
                  onChange={(e) =>
                    updatePhone(phone.id, { label: e.target.value })
                  }
                  placeholder="Label"
                />
                <Input
                  aria-label={`Phone ${index + 1} number`}
                  value={phone.number}
                  onChange={(e) =>
                    updatePhone(phone.id, { number: e.target.value })
                  }
                  placeholder="+1 555 123 4567"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-0.5 shrink-0"
                aria-label={`Remove phone ${index + 1}`}
                disabled={contact.phones.length === 1}
                onClick={() =>
                  onChange(
                    setField(
                      contact,
                      "phones",
                      contact.phones.filter((p) => p.id !== phone.id),
                    ),
                  )
                }
              >
                <XIcon />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
            Emails
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange(
                setField(contact, "emails", [...contact.emails, emptyEmail()]),
              )
            }
          >
            <PlusIcon /> Add email
          </Button>
        </div>
        <div className="grid gap-2">
          {contact.emails.map((email, index) => (
            <div key={email.id} className="flex items-start gap-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-[minmax(0,7rem)_1fr]">
                <Input
                  aria-label={`Email ${index + 1} label`}
                  value={email.label}
                  onChange={(e) =>
                    updateEmail(email.id, { label: e.target.value })
                  }
                  placeholder="Label"
                />
                <Input
                  aria-label={`Email ${index + 1} address`}
                  value={email.address}
                  onChange={(e) =>
                    updateEmail(email.id, { address: e.target.value })
                  }
                  placeholder="jane@example.com"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-0.5 shrink-0"
                aria-label={`Remove email ${index + 1}`}
                disabled={contact.emails.length === 1}
                onClick={() =>
                  onChange(
                    setField(
                      contact,
                      "emails",
                      contact.emails.filter((e) => e.id !== email.id),
                    ),
                  )
                }
              >
                <XIcon />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
          Web &amp; address
        </h2>
        <div className="grid gap-1.5">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            value={contact.website}
            onChange={(e) =>
              onChange(setField(contact, "website", e.target.value))
            }
            placeholder="https://example.com"
            inputMode="url"
            autoComplete="url"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="street">Street</Label>
          <Input
            id="street"
            value={contact.street}
            onChange={(e) =>
              onChange(setField(contact, "street", e.target.value))
            }
            placeholder="1 Main Street"
            autoComplete="street-address"
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="grid gap-1.5">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={contact.city}
              onChange={(e) =>
                onChange(setField(contact, "city", e.target.value))
              }
              autoComplete="address-level2"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="region">State / region</Label>
            <Input
              id="region"
              value={contact.region}
              onChange={(e) =>
                onChange(setField(contact, "region", e.target.value))
              }
              autoComplete="address-level1"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="postalCode">Postal code</Label>
            <Input
              id="postalCode"
              value={contact.postalCode}
              onChange={(e) =>
                onChange(setField(contact, "postalCode", e.target.value))
              }
              autoComplete="postal-code"
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            value={contact.country}
            onChange={(e) =>
              onChange(setField(contact, "country", e.target.value))
            }
            autoComplete="country-name"
          />
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
          Notes
        </h2>
        <Textarea
          aria-label="Notes"
          value={contact.note}
          onChange={(e) => onChange(setField(contact, "note", e.target.value))}
          placeholder="Anything else worth sharing — how you met, social links, etc."
          rows={3}
        />
      </section>
    </form>
  );
}
