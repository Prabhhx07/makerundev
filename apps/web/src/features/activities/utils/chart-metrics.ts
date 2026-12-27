import type { SeriesBounds } from "@/lib/api/model/series-bounds.gen";
import {
  cadence,
  cyclingCadence,
  groundContact,
  groundContactBalance,
  heartRate,
  legSpringStiffness,
  humidity,
  type Metric as Figure,
  metres,
  pace,
  power,
  respirationRate,
  speed,
  stepLength,
  temperature,
  UNITS,
  verticalOscillation,
  verticalRatio,
  withUnit,
} from "@/lib/format";
import type { Term } from "@/lib/glossary";
import { clockTicks, speedTicks, type Tick, valueTicks } from "@/lib/ticks";

export type Metric = keyof SeriesBounds;

function measured(
  metric: Metric,
  title: Term,
  figure: Figure,
  format: (value: number) => string,
  minSpan: number,
  ticks = valueTicks,
) {
  return {
    metric,
    title,
    unit: UNITS[figure],
    format: (value: number) => withUnit(figure, format(value)),
    ticks,
    minSpan,
  };
}

function oscillationTicks(low: number, high: number, most: number) {
  return valueTicks(low / 10, high / 10, most).map((tick) => ({ ...tick, value: tick.value * 10 }));
}

export const CHARTS: {
  metric: Metric;
  title: Term;
  unit: string | null;
  format: (value: number) => string;
  ticks: (low: number, high: number, most: number) => Tick[];
  minSpan: number;
  most?: number;
  reversed?: boolean;
  smoothing?: Term;
}[] = [
  {
    metric: "pace_s_per_km",
    title: "Pace",
    unit: UNITS.pace,
    format: (value) => withUnit("pace", pace(value)),
    ticks: clockTicks,
    minSpan: 60,
    reversed: true,
    smoothing: "Pace chart",
  },
  {
    metric: "speed_mps",
    title: "Speed",
    unit: UNITS.speed,
    format: (value) => withUnit("speed", speed(value)),
    ticks: speedTicks,
    minSpan: 5 / 3.6,
    smoothing: "Speed chart",
  },
  measured("heart_rate_bpm", "Heart rate", "heart_rate", heartRate, 20),
  measured("altitude_m", "Elevation", "metres", metres, 20),
  measured("cadence_spm", "Cadence", "cadence", cadence, 20),
  measured("cadence_rpm", "Cadence", "cycling_cadence", cyclingCadence, 20),
  measured("power_w", "Power", "power", power, 50),
  measured("ground_contact_time_ms", "Ground contact time", "ground_contact", groundContact, 40),
  measured(
    "vertical_oscillation_mm",
    "Vertical oscillation",
    "vertical_oscillation",
    verticalOscillation,
    20,
    oscillationTicks,
  ),
  measured("step_length_m", "Step length", "step_length", stepLength, 0.2),
  measured("vertical_ratio_percent", "Vertical ratio", "vertical_ratio", verticalRatio, 2),
  measured(
    "ground_contact_balance_percent",
    "Ground contact balance",
    "ground_contact_balance",
    groundContactBalance,
    2,
  ),
  measured("respiration_rate_breaths_per_min", "Respiration rate", "respiration_rate", respirationRate, 10),
  measured("temperature_c", "Temperature", "temperature", temperature, 5),
  measured("stryd_power_w", "Power", "power", power, 50),
  measured("stryd_form_power_w", "Form power", "power", power, 20),
  measured("stryd_air_power_w", "Air power", "power", power, 20),
  measured(
    "stryd_leg_spring_stiffness_kn_per_m",
    "Leg spring stiffness",
    "leg_spring_stiffness",
    legSpringStiffness,
    2,
  ),
  measured("stryd_cadence_spm", "Cadence", "cadence", cadence, 20),
  measured("stryd_ground_contact_time_ms", "Ground contact time", "ground_contact", groundContact, 40),
  measured(
    "stryd_vertical_oscillation_mm",
    "Vertical oscillation",
    "vertical_oscillation",
    verticalOscillation,
    20,
    oscillationTicks,
  ),
  measured("stryd_temperature_c", "Temperature", "temperature", temperature, 5),
  { ...measured("stryd_humidity_percent", "Humidity", "humidity", humidity, 10), most: 100 },
];
