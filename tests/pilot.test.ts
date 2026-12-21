import { expect, test } from "bun:test";
import { cases, prompt } from "./pilot";

test("Council comparison changes only the second assignment", () => {
  for (const [i, brief] of cases.entries()) {
    const [ordinary, analytical, mixed] = ["A", "B", "C"].map(arm => prompt(i, arm));
    expect(ordinary.startsWith(brief)).toBe(true);
    for (const text of [analytical, mixed]) {
      expect(text.split(brief)).toHaveLength(2);
      expect(text.endsWith(ordinary.slice(brief.length))).toBe(true);
    }
    expect(analytical).toContain("2. **Decision Matrix**");
    expect(mixed).toContain("2. **Actor-Network Mapper**");
    const strip = (text: string) => text.replace(/^2\. .+$/m, "");
    expect(strip(analytical)).toEqual(strip(mixed));
  }
  expect(() => prompt(0, "D")).toThrow();
  expect(() => prompt(3, "C")).toThrow();
});
