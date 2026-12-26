import { describe, expect, it } from "vitest";

import { getPackageVersion } from "./paths.js";

describe("getPackageVersion", () => {
  it("package.json の version を返す", () => {
    expect(getPackageVersion()).toBe("1.0.0");
  });
});
