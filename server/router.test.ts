import { describe, expect, it } from "vitest";
import { appRouter } from "./router";

describe("appRouter", () => {
  const caller = appRouter.createCaller({});

  // Checks: hello greets the name it is given.
  // Expected: { greeting: "Hello, Ada!" }
  it("greets by name", async () => {
    expect(await caller.hello({ name: "Ada" })).toEqual({ greeting: "Hello, Ada!" });
  });

  // Checks: the Zod input schema rejects an empty name.
  // Expected: the call throws.
  it("rejects an empty name", async () => {
    await expect(caller.hello({ name: "" })).rejects.toThrow();
  });
});
