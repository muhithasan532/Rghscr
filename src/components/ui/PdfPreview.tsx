import { useState } from "react";
import { Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PdfPreviewButtonProps = {
  url: string;
  title?: string;
  label?: string;
  className?: string;
};

/**
 * A modern "Eye / Preview" button that opens a clean modal displaying the PDF
 * inline via an embedded iframe, so users can view before downloading.
 */
export function PdfPreviewButton({
  url,
  title = "PDF প্রিভিউ",
  label = "প্রিভিউ",
  className = "",
}: PdfPreviewButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground ${className}`}
      >
        <Eye className="size-3" /> {label}
      </button>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="pr-8">{title}</DialogTitle>
        </DialogHeader>
        {url && (
          <iframe
            src={url}
            title={title}
            className="h-[70vh] w-full rounded-lg border bg-white"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
