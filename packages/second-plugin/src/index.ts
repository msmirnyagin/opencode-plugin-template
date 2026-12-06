import { Plugin } from "@opencode/plugin/effect"
import { Effect, Schema } from "effect"
import { makeMessage } from "./message.ts"

export default Plugin.define({
  id: "second-plugin",
  effect: (ctx) =>
    Effect.gen(function* () {
      yield* Effect.logInfo("second-plugin loaded", { version: ctx.app.version })

      yield* ctx.tool.transform((editor) => {
        editor.namespace({
          name: "second",
          description: "Tools from second-plugin",
        })
        editor.add({
          name: "hello",
          description: "Say hello from the second plugin.",
          input: Schema.Struct({}),
          output: Schema.Struct({ message: Schema.String }),
          options: { namespace: "second" },
          execute: () => Effect.succeed({ output: { message: makeMessage() } }),
        })
      })
    }),
})

