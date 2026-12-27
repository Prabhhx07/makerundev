import { describe, expect, it } from "vitest";

import { CHARTS, type Metric } from "@/features/activities/utils/chart-metrics";
import { domain } from "@/features/activities/utils/plot";

function plotted(metric: Metric, low: number, high: number) {
  const chart = CHARTS.find((item) => item.metric === metric);
  if (!chart) throw new Error(`no chart for ${metric}`);
  return domain({ low, high }, chart.minSpan, chart.most);
}

describe("a chart's value axis", () => {
  it("runs between the bounds of a reading that moves", () => {
    expect(plotted("heart_rate_bpm", 121, 174)).toEqual([121, 174]);
  });

  it("widens a steady reading around its midpoint, so a step of jitter stays small", () => {
    expect(plotted("cadence_spm", 174, 176)).toEqual([165, 185]);
    expect(plotted("ground_contact_time_ms", 238, 238)).toEqual([218, 258]);
    expect(plotted("pace_s_per_km", 295, 305)).toEqual([270, 330]);
  });

  it("starts at zero instead of widening a reading below it", () => {
    expect(plotted("stryd_air_power_w", 1, 4)).toEqual([0, 20]);
    expect(plotted("altitude_m", 2, 6)).toEqual([0, 20]);
  });

  it("ends at the most a reading can be instead of widening past it", () => {
    expect(plotted("stryd_humidity_percent", 96, 100)).toEqual([90, 100]);
    expect(plotted("stryd_humidity_percent", 40, 42)).toEqual([36, 46]);
  });

  it("keeps a range that dips below zero centred", () => {
    expect(plotted("altitude_m", -3, 1)).toEqual([-11, 9]);
  });
});
