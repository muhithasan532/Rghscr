import { useCallback, useRef, useState } from "react";
import { Upload, X, ImageIcon, FileText, Loader2 } from "lucide-react";

type DropZoneProps = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
  hint?: string;
};

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DropZone({ value, onChange, label, className = "", hint }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 10 * 1024 * 1024) {
        alert("ফাইলের সাইজ ১০MB এর বেশি হতে পারবে না।");
        return;
      }
      setUploading(true);
      try {
        // Files are embedded directly as Base64 data URLs, bypassing any
        // Supabase Storage bucket (avoids 403 / RLS errors entirely).
        const base64 = await readAsBase64(file);
        onChange(base64);
      } finally {
        setUploading(false);
      }
    },
    [onChange],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  return (
    <div className={`relative ${className}`}>
      {label && <span className="mb-1 block text-sm font-bold">{label}</span>}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/50"
        }`}
      >
        {uploading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> আপলোড হচ্ছে...
          </div>
        ) : value ? (
          <div className="relative w-full">
            <img
              src={value}
              alt="আপলোডকৃত ছবি"
              className="h-32 w-full rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-destructive text-destructive-foreground"
            >
              <X className="size-3" />
            </button>
          </div>
        ) : (
          <>
            <div className="grid size-10 place-items-center rounded-full bg-muted">
              <ImageIcon className="size-5 text-muted-foreground" />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              ছবি এখানে ড্র্যাগ করুন অথবা ক্লিক করে নির্বাচন করুন
            </p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {(hint || label === "ছবি") && (
        <p className="mt-1 text-xs text-muted-foreground">
          {hint ?? "সেরা মানের জন্য ৪:৫ (পোর্ট্রেট) অনুপাতের ছবি ব্যবহার করুন, কমপক্ষে ৪০০×৫০০ px"}
        </p>
      )}
    </div>
  );
}

type MultiDropZoneProps = {
  values: string[];
  onChange: (values: string[]) => void;
  label?: string;
  max?: number;
  hint?: string;
};

export function MultiDropZone({ values, onChange, label, max = 10, hint }: MultiDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const addFiles = useCallback(
    async (files: FileList) => {
      const remaining = max - values.length;
      const newFiles = Array.from(files).slice(0, remaining).filter((f) => f.type.startsWith("image/"));
      if (newFiles.length === 0) return;
      setUploading(true);
      try {
        const urls = await Promise.all(newFiles.map((file) => readAsBase64(file)));
        onChange([...values, ...urls]);
      } finally {
        setUploading(false);
      }
    },
    [values, onChange, max],
  );

  const removeAt = useCallback(
    (idx: number) => {
      onChange(values.filter((_, i) => i !== idx));
    },
    [values, onChange],
  );

  return (
    <div>
      {label && <span className="mb-1 block text-sm font-bold">{label}</span>}
      {values.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {values.map((src, i) => (
            <div key={i} className="relative">
              <img src={src} alt="" className="h-20 w-full rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-destructive-foreground"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      {values.length < max && (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-4 transition-colors hover:border-primary/50 hover:bg-muted/50"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="size-4 text-muted-foreground" />
          )}
          <span className="text-xs text-muted-foreground">
            {uploading ? "আপলোড হচ্ছে..." : `ছবি আপলোড করুন (${values.length}/${max})`}
          </span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

type PdfDropZoneProps = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
};

export function PdfDropZone({ value, onChange, label, className = "" }: PdfDropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        alert("শুধুমাত্র PDF ফাইল আপলোড করুন।");
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        alert("ফাইলের সাইজ ১৫MB এর বেশি হতে পারবে না।");
        return;
      }
      setUploading(true);
      try {
        // PDFs are embedded directly as Base64 data URLs, bypassing Storage.
        const base64 = await readAsBase64(file);
        onChange(base64);
      } finally {
        setUploading(false);
      }
    },
    [onChange],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div className={`relative ${className}`}>
      {label && <span className="mb-1 block text-sm font-bold">{label}</span>}
      <div
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragging
            ? "border-primary bg-primary/5"
            : value
              ? "border-green-400 bg-green-50 dark:bg-green-950/20"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
        }`}
      >
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">
          {uploading ? (
            <Loader2 className="size-5 animate-spin text-primary" />
          ) : (
            <FileText className="size-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {value ? (
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold text-green-700 dark:text-green-400">
                {uploading ? "আপলোড হচ্ছে..." : "পিডিএফ আপলোড করা হয়েছে"}
              </span>
              {!uploading && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onChange(""); }}
                  className="shrink-0 grid size-5 place-items-center rounded-full bg-destructive text-destructive-foreground"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              PDF ফাইল ড্র্যাগ করুন অথবা ক্লিক করে নির্বাচন করুন
            </p>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
