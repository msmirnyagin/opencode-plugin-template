import { describe, expect, it } from "bun:test"
import { makeGreeting } from "../src/greeting.ts"

describe("makeGreeting", () => {
  it("greets by name", () => {
    expect(makeGreeting("Hello", "Ann")).toBe("Hello Ann!")
  })
})
