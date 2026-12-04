import { Plugin } from "@opencode/plugin/effect"
import { Effect, Schema } from "effect"
import { makeGreeting } from "./greeting.ts"
import { decodeOptions } from "./options.ts"

export default Plugin.define({
  id: "my-plugin",
  effect: (ctx) =>
    Effect.gen(function* () {
      // Invalid options stop the plugin here, instead of turning up later as a wrong value.
      const options = yield* decodeOptions(ctx.options).pipe(Effect.orDie)
      yield* Effect.logInfo("my-plugin loaded", { version: ctx.app.version })

      yield* ctx.tool.transform((editor) => {
        // Declares the namespace. A tool joins it through `options.namespace` below.
        editor.namespace({
          name: "my",
          description: "Tools from my-plugin",
        })
        editor.add({
          name: "greeting",
          description: "Greet someone by name.",
          input: Schema.Struct({ name: Schema.String }),
          output: Schema.Struct({ greeting: Schema.String }),
          options: { namespace: "my" },
          execute: ({ name }) =>
            Effect.succeed({ output: { greeting: makeGreeting(options.salutation, name) } }),
        })
      })
    }),
})
