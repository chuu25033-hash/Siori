import { NIGHT_START_HOUR, TIME_OF_DAY_START_HOUR } from "@/data/scenery";
import type { TimeOfDay } from "@/types";

export function getTimeOfDay(date: Date): TimeOfDay {
  const hour = date.getHours();
  if (hour >= NIGHT_START_HOUR || hour < TIME_OF_DAY_START_HOUR.dawn) return "night";
  if (hour < TIME_OF_DAY_START_HOUR.day) return "dawn";
  if (hour < TIME_OF_DAY_START_HOUR.evening) return "day";
  return "evening";
}
