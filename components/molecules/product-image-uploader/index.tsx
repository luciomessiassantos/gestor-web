"use client";

import { useEffect } from "react";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/dropzone";
import { useSupabaseUpload } from "@/hooks/use-supabase-upload";

export function ProductImageUploader({
  onUploadedPaths,
}: {
  onUploadedPaths: (paths: string[]) => void;
}) {
  const upload = useSupabaseUpload({
    bucketName: "products",
    path: "catalog",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxFiles: 5,
    maxFileSize: 5 * 1024 * 1024, // 5 MB
  });

  useEffect(() => {
    if (upload.isSuccess && upload.successes.length > 0) {
      onUploadedPaths(upload.successes.map((name) => `catalog/${name}`));
    }
  }, [upload.isSuccess, upload.successes, onUploadedPaths]);

  return (
    <Dropzone {...upload}>
      <DropzoneEmptyState />
      <DropzoneContent />
    </Dropzone>
  );
}
