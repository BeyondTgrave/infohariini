import {
  Car,
  Clapperboard,
  CloudSun,
  Coins,
  Cpu,
  Ellipsis,
  Globe2,
  HeartPulse,
  Landmark,
  MapPin,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export const SITE = {
  name: "InfoHariIni",
  tagline: "Satu Portal, Semua Berita Terkini",
  description:
    "Portal informasi harian Jakarta: berita terkini, cuaca, kualitas udara, kepadatan lalu lintas, dan gempa — dalam satu dashboard.",
  quote: "Karena Anda Berhak Tahu Apa yang Terjadi Hari Ini",
} as const;

export const LOCATION = {
  city: "Jakarta",
  area: "Jakarta Pusat",
  kelurahan: "Gambir",
  kecamatan: "Gambir",
  adm4: "31.71.01.1001",
  lat: -6.1754,
  lon: 106.8272,
  timezone: "Asia/Jakarta",
} as const;

export type NewsCategorySlug =
  | "nasional"
  | "jakarta"
  | "ekonomi"
  | "kesehatan"
  | "internasional"
  | "tekno"
  | "olahraga"
  | "hiburan";

export type OtherCategorySlug = "lainnya";

export type CategoryMeta = {
  slug: NewsCategorySlug;
  label: string;
  color: string;
  icon: LucideIcon;
  description: string;
};

export const NEWS_CATEGORIES: Record<NewsCategorySlug, CategoryMeta> = {
  nasional: {
    slug: "nasional",
    label: "Nasional",
    color: "#8B5CF6",
    icon: Landmark,
    description: "Politik, hukum, pemerintahan, dan peristiwa dalam negeri.",
  },
  jakarta: {
    slug: "jakarta",
    label: "Jakarta",
    color: "#14B8A6",
    icon: MapPin,
    description: "Peristiwa dan kebijakan terbaru di Jakarta.",
  },
  ekonomi: {
    slug: "ekonomi",
    label: "Ekonomi",
    color: "#F59E0B",
    icon: Coins,
    description: "Harga, pasar, bisnis, dan keuangan.",
  },
  kesehatan: {
    slug: "kesehatan",
    label: "Kesehatan",
    color: "#22C55E",
    icon: HeartPulse,
    description: "Tips kesehatan, kasus penyakit, dan layanan medis.",
  },
  internasional: {
    slug: "internasional",
    label: "Internasional",
    color: "#EF4444",
    icon: Globe2,
    description: "Berita dunia, hubungan luar negeri, dan isu global.",
  },
  tekno: {
    slug: "tekno",
    label: "Teknologi",
    color: "#38BDF8",
    icon: Cpu,
    description: "Gadget, sains, internet, dan perkembangan teknologi.",
  },
  olahraga: {
    slug: "olahraga",
    label: "Olahraga",
    color: "#84CC16",
    icon: Trophy,
    description: "Sepak bola, bulu tangkis, dan berita olahraga lain.",
  },
  hiburan: {
    slug: "hiburan",
    label: "Hiburan",
    color: "#EC4899",
    icon: Clapperboard,
    description: "Film, musik, selebritas, dan hiburan populer.",
  },
};

export const NEWS_CATEGORY_LIST: CategoryMeta[] = Object.values(NEWS_CATEGORIES);

export const NEWS_CATEGORY_SLUGS = Object.keys(
  NEWS_CATEGORIES,
) as NewsCategorySlug[];

/** Kategori yang tampil di grid beranda (mengikuti referensi UI). */
export type HomeCategory = {
  slug: "lalu-lintas" | "cuaca" | "kesehatan" | "ekonomi" | "nasional" | "internasional" | "lainnya";
  label: string;
  description: string;
  color: string;
  icon: LucideIcon;
  href: string;
};

export const HOME_CATEGORIES: HomeCategory[] = [
  {
    slug: "lalu-lintas",
    label: "Lalu Lintas",
    description: "Info jalan, kepadatan, insiden, dan rekayasa lalu lintas",
    color: "#2F80ED",
    icon: Car,
    href: "/lalu-lintas",
  },
  {
    slug: "kesehatan",
    label: "Kesehatan",
    description: "Tips kesehatan, kasus, dan layanan medis",
    color: "#22C55E",
    icon: HeartPulse,
    href: "/kategori/kesehatan",
  },
  {
    slug: "cuaca",
    label: "Cuaca",
    description: "Prakiraan cuaca, peringatan dini, dan iklim",
    color: "#38BDF8",
    icon: CloudSun,
    href: "/cuaca",
  },
  {
    slug: "ekonomi",
    label: "Ekonomi",
    description: "Harga, pasar, bisnis, dan keuangan",
    color: "#F59E0B",
    icon: Coins,
    href: "/kategori/ekonomi",
  },
  {
    slug: "nasional",
    label: "Nasional",
    description: "Politik, hukum, pemerintahan, dan peristiwa",
    color: "#8B5CF6",
    icon: Landmark,
    href: "/kategori/nasional",
  },
  {
    slug: "internasional",
    label: "Internasional",
    description: "Berita dunia dan hubungan luar negeri",
    color: "#EF4444",
    icon: Globe2,
    href: "/kategori/internasional",
  },
  {
    slug: "lainnya",
    label: "Lainnya",
    description: "Teknologi, olahraga, hiburan, dan Jakarta",
    color: "#64748B",
    icon: Ellipsis,
    href: "/kategori/lainnya",
  },
];

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; description: string }[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Lalu Lintas", href: "/lalu-lintas" },
  { label: "Kesehatan", href: "/kategori/kesehatan" },
  { label: "Cuaca", href: "/cuaca" },
  { label: "Ekonomi", href: "/kategori/ekonomi" },
  { label: "Nasional", href: "/kategori/nasional" },
  { label: "Internasional", href: "/kategori/internasional" },
  {
    label: "Lainnya",
    href: "/kategori/lainnya",
    children: [
      {
        label: "Jakarta",
        href: "/kategori/jakarta",
        description: "Peristiwa dan kebijakan ibu kota",
      },
      {
        label: "Teknologi",
        href: "/kategori/tekno",
        description: "Gadget, sains, dan internet",
      },
      {
        label: "Olahraga",
        href: "/kategori/olahraga",
        description: "Sepak bola, bulu tangkis, dan lainnya",
      },
      {
        label: "Hiburan",
        href: "/kategori/hiburan",
        description: "Film, musik, dan selebritas",
      },
    ],
  },
];

/** Kategori konten untuk halaman /kategori/[slug]. */
export const CATEGORY_PAGES: Record<
  NewsCategorySlug | OtherCategorySlug,
  { label: string; color: string; icon: LucideIcon; description: string; categories: NewsCategorySlug[] }
> = {
  nasional: {
    label: "Nasional",
    color: NEWS_CATEGORIES.nasional.color,
    icon: NEWS_CATEGORIES.nasional.icon,
    description: NEWS_CATEGORIES.nasional.description,
    categories: ["nasional"],
  },
  jakarta: {
    label: "Jakarta",
    color: NEWS_CATEGORIES.jakarta.color,
    icon: NEWS_CATEGORIES.jakarta.icon,
    description: NEWS_CATEGORIES.jakarta.description,
    categories: ["jakarta"],
  },
  ekonomi: {
    label: "Ekonomi",
    color: NEWS_CATEGORIES.ekonomi.color,
    icon: NEWS_CATEGORIES.ekonomi.icon,
    description: NEWS_CATEGORIES.ekonomi.description,
    categories: ["ekonomi"],
  },
  kesehatan: {
    label: "Kesehatan",
    color: NEWS_CATEGORIES.kesehatan.color,
    icon: NEWS_CATEGORIES.kesehatan.icon,
    description: NEWS_CATEGORIES.kesehatan.description,
    categories: ["kesehatan"],
  },
  internasional: {
    label: "Internasional",
    color: NEWS_CATEGORIES.internasional.color,
    icon: NEWS_CATEGORIES.internasional.icon,
    description: NEWS_CATEGORIES.internasional.description,
    categories: ["internasional"],
  },
  tekno: {
    label: "Teknologi",
    color: NEWS_CATEGORIES.tekno.color,
    icon: NEWS_CATEGORIES.tekno.icon,
    description: NEWS_CATEGORIES.tekno.description,
    categories: ["tekno"],
  },
  olahraga: {
    label: "Olahraga",
    color: NEWS_CATEGORIES.olahraga.color,
    icon: NEWS_CATEGORIES.olahraga.icon,
    description: NEWS_CATEGORIES.olahraga.description,
    categories: ["olahraga"],
  },
  hiburan: {
    label: "Hiburan",
    color: NEWS_CATEGORIES.hiburan.color,
    icon: NEWS_CATEGORIES.hiburan.icon,
    description: NEWS_CATEGORIES.hiburan.description,
    categories: ["hiburan"],
  },
  lainnya: {
    label: "Lainnya",
    color: "#64748B",
    icon: Ellipsis,
    description:
      "Kumpulan berita Jakarta, teknologi, olahraga, dan hiburan pilihan hari ini.",
    categories: ["jakarta", "tekno", "olahraga", "hiburan"],
  },
};

export const CATEGORY_PAGE_SLUGS = Object.keys(CATEGORY_PAGES) as (
  | NewsCategorySlug
  | OtherCategorySlug
)[];

export function getCategoryColor(slug: string): string {
  return (
    NEWS_CATEGORIES[slug as NewsCategorySlug]?.color ?? "#64748B"
  );
}

export function getCategoryLabel(slug: string): string {
  return NEWS_CATEGORIES[slug as NewsCategorySlug]?.label ?? "Berita";
}
