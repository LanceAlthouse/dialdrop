"use client";

import * as React from "react";
import {
  CheckIcon,
  CopyIcon,
  LinkIcon,
  QrCodeIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { emptyContact, hasContent, type Contact } from "@/lib/contact";
import { buildShareUrl, contactFromParams } from "@/lib/url";
import { contactToText, copyText } from "@/lib/text";
import { ContactForm } from "@/components/contact-form";
import { ContactPreview } from "@/components/contact-preview";
import { QrModal } from "@/components/qr-modal";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function subscribeToUrl(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getSearchSnapshot(): string {
  return window.location.search;
}

function getSearchServerSnapshot(): string {
  return "";
}

export default function Home() {
  // The URL is the source of truth for a shared profile. During hydration the
  // server snapshot (empty) is used, so the prerendered shell always matches;
  // right after hydration the real query string is picked up and the contact
  // is restored — no effect-driven setState, no hydration mismatch.
  const search = React.useSyncExternalStore(
    subscribeToUrl,
    getSearchSnapshot,
    getSearchServerSnapshot,
  );

  const linkedContact = React.useMemo(
    () => (search ? contactFromParams(new URLSearchParams(search)) : null),
    [search],
  );

  const [editedContact, setEditedContact] = React.useState<Contact | null>(
    null,
  );
  const [qrOpen, setQrOpen] = React.useState(false);
  const [justReset, setJustReset] = React.useState(false);
  const [textCopied, setTextCopied] = React.useState(false);

  const contact: Contact = editedContact ?? linkedContact ?? emptyContact();

  // Keep the address bar in sync once the user has interacted, so the current
  // profile is always a shareable, restorable link — no server involved.
  React.useEffect(() => {
    if (!editedContact) return;
    window.history.replaceState(null, "", buildShareUrl(contact));
  }, [contact, editedContact]);

  const handleChange = (next: Contact) => setEditedContact(next);

  const handleReset = () => {
    setEditedContact(emptyContact());
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 1200);
  };

  const handleCopyText = async () => {
    if (await copyText(contactToText(contact))) {
      setTextCopied(true);
      window.setTimeout(() => setTextCopied(false), 1600);
    }
  };

  const canShare = hasContent(contact);
  const showLinkBanner = linkedContact !== null && editedContact === null;

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 pb-10 sm:px-6">
      <header className="flex items-center justify-between py-5">
        <div className="flex items-center gap-2.5">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <QrCodeIcon className="size-5" />
          </div>
          <div>
            <h1 className="text-lg leading-tight font-semibold">DialDrop</h1>
            <p className="text-muted-foreground text-xs">
              Share a contact by QR. Nothing stored, nothing sent.
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      {showLinkBanner && (
        <div className="bg-muted/50 text-muted-foreground mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
          <LinkIcon className="size-4 shrink-0" />
          Loaded from a shared link — edit anything and the link updates.
        </div>
      )}

      <main className="grid flex-1 gap-6 lg:grid-cols-[1fr_22rem]">
        <Card>
          <CardContent className="px-5 sm:px-6">
            <ContactForm contact={contact} onChange={handleChange} />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <ContactPreview contact={contact} />

          <div className="grid gap-2">
            <Button
              size="lg"
              className="w-full text-base"
              disabled={!canShare}
              onClick={() => setQrOpen(true)}
            >
              <QrCodeIcon className="size-5" /> Show QR
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                disabled={!canShare}
                onClick={handleCopyText}
              >
                {textCopied ? (
                  <>
                    <CheckIcon /> Copied
                  </>
                ) : (
                  <>
                    <CopyIcon /> Copy text
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleReset}>
                {justReset ? (
                  <>
                    <CheckIcon /> Reset
                  </>
                ) : (
                  <>
                    <RotateCcwIcon /> Reset
                  </>
                )}
              </Button>
            </div>
          </div>

          <p className="text-muted-foreground flex items-start gap-2 text-xs">
            <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0" />
            Everything happens in your browser. The QR code and the share link
            carry your contact — DialDrop has no backend and stores nothing.
          </p>
        </div>
      </main>

      <footer className="text-muted-foreground pt-8 text-center text-xs">
        DialDrop · AGPL-3.0 · open source —{" "}
        <a
          className="hover:text-foreground underline underline-offset-4"
          href="https://github.com/LanceAlthouse/dialdrop"
          rel="noopener noreferrer"
          target="_blank"
        >
          source on GitHub
        </a>
      </footer>

      <QrModal open={qrOpen} onOpenChange={setQrOpen} contact={contact} />
    </div>
  );
}
