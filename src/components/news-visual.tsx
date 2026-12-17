import { NEWS_CATEGORIES, type NewsCategorySlug } from "@/lib/constants";
import { hexToRgba, cn } from "@/lib/utils";
import { SafeImage } from "./safe-image";

/** Fallback visual untuk berita tanpa gambar (mis. agregator Google News). */
export function CategoryVisual({
  category,
  className,
  compact = false,
}: {
  category: NewsCategorySlug;
  className?: string;
  compact?: boolean;
}) {
  const meta = NEWS_CATEGORIES[category] ?? NEWS_CATEGORIES.nasional;
  const Icon = meta.icon;
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden",
        className,
      )}
      style={{
        background: `radial-gradient(120% 120% at 15% 0%, ${hexToRgba(meta.color, 0.42)} 0%, rgba(10, 21, 38, 0.96) 62%, #081221 100%)`,
      }}
      aria-hidden
    >
      <span
        className="absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: meta.color }}
      />
      <Icon
        className={cn(
          "relative text-white/85 drop-shadow",
          compact ? "h-5 w-5" : "h-8 w-8",
        )}
        strokeWidth={1.8}
      />
    </div>
  );
}

/** Thumbnail berita: gambar eksternal dengan fallback gradasi + ikon kategori. */
export function NewsThumb({
  imageUrl,
  title,
  category,
  className,
  priority = false,
  compactFallback = false,
}: {
  imageUrl: string | null | undefined;
  title: string;
  category: NewsCategorySlug;
  className?: string;
  priority?: boolean;
  compactFallback?: boolean;
}) {
  if (!imageUrl) {
    return <CategoryVisual category={category} className={className} compact={compactFallback} />;
  }
  return (
    <SafeImage
      src={imageUrl}
      alt={title}
      priority={priority}
      className={className}
      fallback={
        <CategoryVisual category={category} className={className} compact={compactFallback} />
      }
    />
  );
}
