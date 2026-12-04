import { Effect } from "effect"
import { describe, expect, it } from "bun:test"
import plugin from "../src/index.ts"

type Context = Parameters<typeof plugin.effect>[0]

/** Minimal stand-in for the plugin context that records what the plugin registers. */
function makeContext(options: unknown = {}) {
  const tools: Record<string, any> = {}
  const namespaces: unknown[] = []
  const ctx = {
    app: { version: "test" },
    options,
    tool: {
      transform: (callback: (editor: any) => void) =>
        Effect.sync(() => {
          callback({
            list: () => Object.values(tools),
            get: (id: string) => tools[id],
            namespace: (namespace: unknown) => {
              namespaces.push(namespace)
            },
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
  return { ctx, tools, namespaces }
}

const load = (ctx: Context) => Effect.runPromise(Effect.scoped(plugin.effect(ctx)))

/** Runs a registered tool the way OpenCode does. */
const execute = (tool: any, input: unknown) => {
  const result: Effect.Effect<any> = tool.execute(input, {})
  return Effect.runPromise(result)
}

describe("my-plugin", () => {
  it("registers my_greeting in the my namespace", async () => {
    const { ctx, tools, namespaces } = makeContext()
    await load(ctx)
    expect(namespaces).toEqual([{ name: "my", description: "Tools from my-plugin" }])
    expect(Object.keys(tools)).toEqual(["my_greeting"])
    expect(tools.my_greeting.options.namespace).toBe("my")
  })

  it("greets with the default salutation", async () => {
    const { ctx, tools } = makeContext()
    await load(ctx)
    const result = await execute(tools.my_greeting, { name: "Ann" })
    expect(result.output).toEqual({ greeting: "Hello Ann!" })
  })

  it("greets with the salutation from options", async () => {
    const { ctx, tools } = makeContext({ salutation: "Hi" })
    await load(ctx)
    const result = await execute(tools.my_greeting, { name: "Ann" })
    expect(result.output).toEqual({ greeting: "Hi Ann!" })
  })

  it("does not load when options are invalid", async () => {
    const { ctx } = makeContext({ salutation: 42 })
    await expect(load(ctx)).rejects.toThrow()
  })
})
