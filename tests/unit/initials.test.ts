import { describe, expect, it } from "vitest";
import { initials } from "@/lib/initials";

describe("lib/initials", () => {
  it("extracts up to two uppercase initials", () => {
    expect(initials("Abel Tesfaye")).toBe("AT");
    expect(initials("Ruth")).toBe("R");
    expect(initials("Mary Jane Watson")).toBe("MJ");
    expect(initials("  selam   girma  ")).toBe("SG");
  });
});
