"use client";

import * as React from "react";
import QRCode from "qrcode";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LinkIcon,
  XIcon,
} from "lucide-react";

import { hasContent, slugifyName, trimmed, type Contact } from "@/lib/contact";
import { buildVCard, vCardBlobUrl } from "@/lib/vcard";
import { buildShareUrl } from "@/lib/url";
import { contactToText, copyText } from "@/lib/text";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface QrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact: Contact;
}

type CopiedAction = "text" | "link" | null;

interface QrResult {
  source: string;
  url: string;
}

export function QrModal({ open, onOpenChange, contact }: QrModalProps) {
  const [qr, setQr] = React.useState<QrResult | null>(null);
  const [copied, setCopied] = React.useState<CopiedAction>(null);

  const clean = React.useMemo(() => trimmed(contact), [contact]);
  const vcardText = React.useMemo(() => buildVCard(clean), [clean]);

  React.useEffect(() => {
    if (!open || !hasContent(clean)) return;
    let active = true;
    QRCode.toDataURL(vcardText, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 720,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQr({ source: vcardText, url });
      })
      .catch(() => {
        if (active) setQr(null);
      });
    return () => {
      active = false;
    };
  }, [open, vcardText, clean]);

  // Only show the QR when it was generated for the current payload, so a
  // stale image never flashes while a new one renders.
  const qrUrl = qr && qr.source === vcardText ? qr.url : null;

  const flashCopied = (action: Exclude<CopiedAction, null>) => {
    setCopied(action);
    window.setTimeout(() => setCopied(null), 1600);
  };

  const handleDownloadVcard = () => {
    const url = vCardBlobUrl(clean);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugifyName(clean.name)}.vcf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyText = async () => {
    if (await copyText(contactToText(clean))) flashCopied("text");
  };

  const handleCopyLink = async () => {
    if (await copyText(buildShareUrl(clean))) flashCopied("link");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed top-0 left-0 flex h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-black p-4 text-white sm:max-w-none sm:p-6"
      >
        <DialogTitle className="sr-only">Scan to save this contact</DialogTitle>
        <DialogDescription className="sr-only">
          Point your phone camera at the QR code. Your phone will offer to save
          the contact natively.
        </DialogDescription>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-y-auto">
          <div className="animate-qr-pop rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            {qrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrUrl}
                alt={`QR code encoding contact: ${clean.name || "contact"}`}
                className="size-[min(72vw,52vh)] sm:size-[min(56vh,420px)]"
                draggable={false}
              />
            ) : (
              <div className="flex size-[min(72vw,52vh)] items-center justify-center text-black sm:size-[min(56vh,420px)]">
                {hasContent(clean) ? (
                  <p className="text-sm">Generating…</p>
                ) : (
                  <p className="text-center text-sm">
                    Nothing to encode yet — add at least one field.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="text-lg font-semibold">
              {clean.name || "Your contact"}
            </p>
            <p className="text-sm text-white/60">
              Scan with your camera — no app needed
            </p>
          </div>

          <div className="grid w-full max-w-sm gap-2">
            <Button onClick={handleDownloadVcard} className="w-full" size="lg">
              <DownloadIcon /> Download .vcf
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                onClick={handleCopyText}
                className="w-full"
              >
                {copied === "text" ? (
                  <>
                    <CheckIcon /> Copied
                  </>
                ) : (
                  <>
                    <CopyIcon /> Copy text
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={handleCopyLink}
                className="w-full"
              >
                {copied === "link" ? (
                  <>
                    <CheckIcon /> Copied
                  </>
                ) : (
                  <>
                    <LinkIcon /> Copy link
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onOpenChange(false)}
          aria-label="Close QR display"
          className="absolute top-3 right-3 text-white hover:bg-white/10 hover:text-white"
        >
          <XIcon className="size-5" />
        </Button>
      </DialogContent>
    </Dialog>
  );
}
