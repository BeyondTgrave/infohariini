"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatWibTime } from "@/lib/time";

type ChartDatum = {
  time: number;
  label: string;
  index: number;
};

type TooltipPayloadItem = {
  payload?: ChartDatum;
};

function TrafficTooltip({
  active,
  payload,
  isDemo,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipPayloadItem>;
  isDemo?: boolean;
}) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0b172a] px-3 py-2 text-xs shadow-2xl">
      <p className="font-semibold text-slate-200">
        Pukul {formatWibTime(datum.time)}
      </p>
      <p className="mt-1 text-slate-300">
        Indeks{" "}
        <strong className="font-bold text-white">{datum.index}/100</strong>
      </p>
      {isDemo && (
        <p className="mt-0.5 text-[10px] text-amber-300/90">Data simulasi</p>
      )}
    </div>
  );
}

export function TrafficDayChart({
  points,
  color = "#38BDF8",
  isDemo = false,
}: {
  points: { time: number; index: number }[];
  color?: string;
  isDemo?: boolean;
}) {
  const data: ChartDatum[] = points.map((point) => ({
    time: point.time,
    label: formatWibTime(point.time).replace(" WIB", ""),
    index: Math.round(point.index),
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-[250px] items-center justify-center text-xs text-slate-500">
        Belum ada data tren untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
        >
          <defs>
            <linearGradient id="trafficAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.36} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(148,163,184,0.12)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "#8ea2c0", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: "#8ea2c0", fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={46}
          />
          <Tooltip
            content={<TrafficTooltip isDemo={isDemo} />}
            cursor={{ stroke: "rgba(148,163,184,0.25)", strokeDasharray: "3 3" }}
          />
          <ReferenceLine
            y={40}
            stroke="rgba(250,204,21,0.32)"
            strokeDasharray="4 4"
          />
          <ReferenceLine
            y={60}
            stroke="rgba(249,115,22,0.38)"
            strokeDasharray="4 4"
          />
          <Area
            type="monotone"
            dataKey="index"
            stroke={color}
            strokeWidth={2.4}
            fill="url(#trafficAreaFill)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: color }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
