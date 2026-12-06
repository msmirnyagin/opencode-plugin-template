import { Effect } from "effect"
import { describe, expect, it } from "bun:test"
import plugin from "../src/index.ts"

type Context = Parameters<typeof plugin.effect>[0]

/** Minimal stand-in for the plugin context that records what the plugin registers. */
function makeContext() {
  const tools: Record<string, any> = {}
  const ctx = {
    app: { version: "test" },
    options: {},
    tool: {
      transform: (callback: (editor: any) => void) =>
        Effect.sync(() => {
          callback({
            list: () => Object.values(tools),
            get: (id: string) => tools[id],
            namespace: () => {},
            add: (tool: any) => {
              tools[[tool.options?.namespace, tool.name].filter(Boolean).join("_")] = tool
            },
            update: () => {},
            remove: (id: string) => {
              delete tools[id]
            },
          })
          return { dispose: Effect.void }
        }),
    },
  } as unknown as Context
  return { ctx, tools }
}

const load = (ctx: Context) => Effect.runPromise(Effect.scoped(plugin.effect(ctx)))

describe("second-plugin", () => {
  it("registers second_hello in the second namespace", async () => {
    const { ctx, tools } = makeContext()
    await load(ctx)
    expect(Object.keys(tools)).toEqual(["second_hello"])
    expect(tools.second_hello.options.namespace).toBe("second")
  })

  it("says hello", async () => {
    const { ctx, tools } = makeContext()
    await load(ctx)
    const result: any = await Effect.runPromise(tools.second_hello.execute({}, {}))
    expect(result.output).toEqual({ message: "Hello from second-plugin!" })
  })
})

