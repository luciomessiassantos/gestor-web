"use client";

import { useState } from "react";
import { Trash2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductImageUploader } from "@/components/molecules/product-image-uploader";
import Image from "next/image";

interface ToggleImageProps {
  url: string;
  marked?: boolean;
  isNew?: boolean;
  onToggle: (url: string, marked: boolean) => void;
}

export function ToggleImage({
  url,
  marked: controlledMarked,
  isNew = false,
  onToggle,
}: ToggleImageProps) {
  const [internalMarked, setInternalMarked] = useState(false);
  const marked = controlledMarked ?? internalMarked;

  function handleClick() {
    const next = !marked;
    if (controlledMarked === undefined) {
      setInternalMarked(next);
    }
    onToggle(url, next);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={marked ? "Desfazer remoção" : "Marcar imagem para remoção"}
      className={cn(
        "group relative h-28 w-28 shrink-0 overflow-hidden rounded-md border bg-muted transition-all",
        marked
          ? "outline-destructive outline-2 outline-dashed"
          : "border-border hover:border-primary"
      )}
    >
      <Image
        width={240}
        height={240}
        src={url}
        loading="lazy"
        alt="Imagem do produto"
        className={cn(
          "h-full w-full object-cover transition-opacity",
          marked && "opacity-35"
        )}
      />

      {isNew && !marked && (
        <span className="absolute left-1.5 top-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
          Nova
        </span>
      )}

      <span
        className={cn(
          "absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition-colors",
          marked
            ? "bg-destructive text-white"
            : "bg-background/85 text-foreground opacity-80 group-hover:opacity-100"
        )}
      >
        {marked ? <Undo2 className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

interface ToggleImageGroupProps {
  images: string[];
  imagesToAdd: string[];
  imagesToRemove: string[];
  onToggleRemove: (url: string, marked: boolean) => void;
  onUploadedPaths: (paths: string[]) => void;
}

export function ToggleImageGroup({
  images,
  imagesToAdd,
  imagesToRemove,
  onToggleRemove,
  onUploadedPaths,
}: ToggleImageGroupProps) {
  const removeSet = new Set(imagesToRemove);

  return (
    <div className="flex items-center gap-3 overflow-x-auto p-2">
      {images.map((url) => (
        <ToggleImage
          key={url}
          url={url}
          marked={removeSet.has(url)}
          onToggle={onToggleRemove}
        />
      ))}

      {imagesToAdd.map((url) => (
        <ToggleImage
          key={`new-${url}`}
          url={url}
          isNew
          marked={false}
          onToggle={onToggleRemove}
        />
      ))}

      <div className="min-w-60 shrink-0 p-2">
        <ProductImageUploader onUploadedPaths={onUploadedPaths} />
      </div>
    </div>
  );
}
