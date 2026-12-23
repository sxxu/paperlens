import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

interface CompletedUpload {
  successful: Array<{
    name: string;
    meta: { objectPath: string; fileUrl: string };
  }>;
}

interface VercelBlobUploaderProps {
  maxFileSize: number;
  buttonClassName?: string;
  children: React.ReactNode;
  onComplete: (result: CompletedUpload) => void;
}

async function storageKeyForUser(userId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(userId));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function VercelBlobUploader({
  maxFileSize,
  buttonClassName,
  children,
  onComplete,
}: VercelBlobUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const uploadFile = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!user?.id) {
      setError("Sign in before uploading a PDF.");
      return;
    }
    if (file.size > maxFileSize) {
      setError("This PDF is larger than the 20 MB upload limit.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file.");
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const ownerKey = await storageKeyForUser(user.id);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const pathname = `paperlens/${ownerKey}/${crypto.randomUUID()}-${safeName}`;
      const blob = await upload(pathname, file, {
        access: "private",
        contentType: "application/pdf",
        handleUploadUrl: "/api/uploads/request-url",
        multipart: file.size > 5 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });

      onComplete({
        successful: [{
          name: file.name,
          meta: { objectPath: blob.pathname, fileUrl: `/objects/${blob.pathname}` },
        }],
      });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The PDF upload failed.");
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        disabled={uploading}
        onChange={(event) => void uploadFile(event.target.files?.[0])}
      />
      <Button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={buttonClassName}
      >
        {uploading ? `Uploading PDF… ${progress}%` : children}
      </Button>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
