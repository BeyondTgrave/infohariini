import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";
import type { WeatherKind } from "@/lib/weather";

export function WeatherIcon({
  kind,
  isDay = true,
  className,
  strokeWidth = 1.75,
}: {
  kind: WeatherKind;
  isDay?: boolean;
  className?: string;
  strokeWidth?: number;
}) {
  const common = { className, strokeWidth, "aria-hidden": true as const };
  switch (kind) {
    case "clear":
      return isDay ? <Sun {...common} /> : <Moon {...common} />;
    case "partly":
      return <CloudSun {...common} />;
    case "cloudy":
      return <Cloud {...common} />;
    case "fog":
      return <CloudFog {...common} />;
    case "drizzle":
      return <CloudDrizzle {...common} />;
    case "rain":
    case "showers":
      return <CloudRain {...common} />;
    case "snow":
      return <CloudSnow {...common} />;
    case "thunder":
      return isDay ? <CloudLightning {...common} /> : <CloudHail {...common} />;
    default:
      return <Cloud {...common} />;
  }
}
