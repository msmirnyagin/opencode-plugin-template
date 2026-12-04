import { Effect } from "effect"
import { describe, expect, it } from "bun:test"
import { decodeOptions } from "../src/options.ts"

const decode = (input: unknown) => Effect.runPromise(decodeOptions(input))

describe("decodeOptions", () => {
  it("falls back to the default salutation", async () => {
    expect(await decode({})).toEqual({ salutation: "Hello" })
  })

  it("reads the salutation from options", async () => {
    expect(await decode({ salutation: "Hi" })).toEqual({ salutation: "Hi" })
  })

  it("rejects a salutation that is not a string", async () => {
    await expect(decode({ salutation: 42 })).rejects.toThrow()
  })
})
