import { describe, expect, it } from "vitest";
import {
  addDays,
  dayKey,
  mondayOf,
  parseInputValue,
  startOfDay,
  toInputValue,
  weekDays,
} from "@/lib/dates";

describe("lib/dates", () => {
  it("formats and parses datetime-local values in Africa/Addis_Ababa (+03:00)", () => {
    const d = parseInputValue("2026-12-03T14:30");
    expect(d.toISOString()).toBe("2026-12-03T11:30:00.000Z");
    expect(toInputValue(d)).toBe("2026-12-03T14:30");
    expect(dayKey(d)).toBe("2026-12-03");
  });

  it("computes mondayOf and 7-day weekDays correctly", () => {
    // 2026-12-03 is a Thursday; Monday is 2026-11-30
    const monday = mondayOf("2026-12-03");
    expect(monday).toBe("2026-11-30");
    expect(weekDays(monday)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });

  it("adds days across month boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  it("computes startOfDay in +03:00", () => {
    expect(startOfDay("2026-12-03").toISOString()).toBe(
      "2026-12-02T21:00:00.000Z"
    );
  });
});
