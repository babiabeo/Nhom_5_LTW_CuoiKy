import { useState } from "react";
import { RiRestaurantLine } from "@remixicon/react";

interface RecipeThumbnailProps {
  imageUrl: string;
  title: string;
  size: "chip" | "card";
}

function RecipeThumbnail({ imageUrl, title, size }: RecipeThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === "chip" ? "size-6 rounded-md" : "size-16 rounded-xl";
  const iconClass = size === "chip" ? "size-4" : "size-7";

  if (!imageUrl || failed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center bg-muted text-muted-foreground transition-colors duration-150 motion-reduce:transition-none ${sizeClass}`}
        aria-hidden="true"
      >
        <RiRestaurantLine className={iconClass} />
      </span>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={size === "card" ? title : ""}
      aria-hidden={size === "chip" ? true : undefined}
      loading="lazy"
      width={size === "chip" ? 24 : 64}
      height={size === "chip" ? 24 : 64}
      className={`shrink-0 object-cover transition-[filter] duration-150 motion-reduce:transition-none dark:brightness-90 ${sizeClass}`}
      onError={() => setFailed(true)}
    />
  );
}

export { RecipeThumbnail };
