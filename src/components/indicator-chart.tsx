"use client";

import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,} from "recharts";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

interface DataPoint {
  date: string;
  [key: string]: string | number;
}

interface Props {
  data: DataPoint[];
  indicators: { code: string; name: string; color: string }[];
}

export default function IndicatorChart({ data, indicators }: Props) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-slate-900">
          指标趋势
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#64748b" }}
                stroke="#cbd5e1"
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                stroke="#cbd5e1"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255,255,255,0.98)",
                  borderColor: "#e2e8f0",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "#0f172a", fontWeight: 600 }}
              />
              {indicators.map((ind) => (
                <Line
                  key={ind.code}
                  type="monotone"
                  dataKey={ind.code}
                  name={ind.name}
                  stroke={ind.color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: ind.color }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
