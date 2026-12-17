import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { CategoryGrid } from "@/components/category-grid";
import { FeaturedNews } from "@/components/featured-news";
import {
  HeroSection,
  LatestSection,
  TrafficSection,
  WeatherSection,
} from "@/components/home-sections";
import { InfoStrip } from "@/components/info-strip";
import {
  FeaturedSkeleton,
  HeroSkeleton,
  ListSkeleton,
  TopicsSkeleton,
  TrafficSkeleton,
  WeatherSkeleton,
} from "@/components/skeletons";
import { TrendingTopics } from "@/components/trending-topics";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] space-y-6 px-4 pb-4 pt-5 md:px-6 lg:space-y-7 lg:px-8">
      <AutoRefresh />

      <section
        aria-label="Ringkasan hari ini"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      >
        <div className="order-1 min-h-[430px] sm:min-h-[470px] lg:order-1 lg:col-span-6 lg:min-h-[520px]">
          <Suspense fallback={<HeroSkeleton />}>
            <HeroSection />
          </Suspense>
        </div>

        <div className="order-3 lg:order-2 lg:col-span-3">
          <Suspense fallback={<ListSkeleton />}>
            <LatestSection />
          </Suspense>
        </div>

        <div className="order-2 flex flex-col gap-4 lg:order-3 lg:col-span-3 lg:gap-5">
          <Suspense fallback={<WeatherSkeleton />}>
            <WeatherSection />
          </Suspense>
          <Suspense fallback={<TrafficSkeleton />}>
            <TrafficSection />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={null}>
        <InfoStrip />
      </Suspense>

      <CategoryGrid />

      <section
        aria-label="Berita pilihan dan topik hangat"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      >
        <div className="lg:col-span-8 xl:col-span-9">
          <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedNews />
          </Suspense>
        </div>
        <div className="lg:col-span-4 xl:col-span-3">
          <Suspense fallback={<TopicsSkeleton />}>
            <TrendingTopics />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
