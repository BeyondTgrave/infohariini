"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthDay } from "@/lib/weather";
import { formatDateKeyShort, wibWeekdayShort } from "@/lib/time";
import { formatNumberId } from "@/lib/utils";

type WeatherDatum = {
  day: string;
  dateLabel: string;
  weekday: string;
  tMax: number;
  tMin: number;
  precip: number;
};

type TooltipPayloadItem = {
  payload?: WeatherDatum;
};

function WeatherTooltip({
  active,
  payload,
  mode,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipPayloadItem>;
  mode: "temp" | "rain";
}) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0b172a] px-3 py-2 text-xs shadow-2xl">
      <p className="font-semibold text-slate-200">
        {datum.weekday}, {datum.dateLabel}
      </p>
      {mode === "temp" ? (
        <div className="mt-1 space-y-0.5 text-slate-300">
          <p>
            Maks{" "}
            <strong className="font-bold text-orange-300">
              {Math.round(datum.tMax)}°C
            </strong>
          </p>
          <p>
            Min{" "}
            <strong className="font-bold text-sky-300">
              {Math.round(datum.tMin)}°C
            </strong>
          </p>
        </div>
      ) : (
        <p className="mt-1 text-slate-300">
          Curah hujan{" "}
          <strong className="font-bold text-sky-300">
            {formatNumberId(datum.precip)} mm
          </strong>
        </p>
      )}
    </div>
  );
}

export function WeatherMonthlyChart({ days }: { days: MonthDay[] }) {
  const data: WeatherDatum[] = days.map((d) => ({
    day: d.date.slice(8, 10),
    dateLabel: formatDateKeyShort(d.date),
    weekday: wibWeekdayShort(d.date),
    tMax: Math.round(d.tMax * 10) / 10,
    tMin: Math.round(d.tMin * 10) / 10,
    precip: Math.round(d.precipSum * 10) / 10,
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-xs text-slate-500">
        Belum ada data cuaca harian untuk bulan ini.
      </div>
    );
  }

  const temps = data.flatMap((d) => [d.tMax, d.tMin]);
  const yMin = Math.floor(Math.min(...temps) - 2);
  const yMax = Math.ceil(Math.max(...temps) + 2);

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-200">
            Suhu harian (°C)
          </h3>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-400" /> Maks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Min
            </span>
          </div>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "#8ea2c0", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                minTickGap={12}
              />
              <YAxis
                domain={[yMin, yMax]}
                tick={{ fill: "#8ea2c0", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={44}
                unit="°"
              />
              <Tooltip
                content={<WeatherTooltip mode="temp" />}
                cursor={{ stroke: "rgba(148,163,184,0.25)", strokeDasharray: "3 3" }}
              />
              <Line
                type="monotone"
                dataKey="tMax"
                stroke="#FB923C"
                strokeWidth={2.4}
                dot={{ r: 2.6, fill: "#FB923C", strokeWidth: 0 }}
                activeDot={{ r: 4.5, strokeWidth: 0 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="tMin"
                stroke="#38BDF8"
                strokeWidth={2.4}
                dot={{ r: 2.6, fill: "#38BDF8", strokeWidth: 0 }}
                activeDot={{ r: 4.5, strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-200">
            Curah hujan harian (mm)
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> Total per hari
          </div>
        </div>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "#8ea2c0", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                minTickGap={12}
              />
              <YAxis
                tick={{ fill: "#8ea2c0", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={44}
                allowDecimals={false}
              />
              <Tooltip
                content={<WeatherTooltip mode="rain" />}
                cursor={{ fill: "rgba(148,163,184,0.08)" }}
              />
              <Bar
                dataKey="precip"
                fill="#3B82F6"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
