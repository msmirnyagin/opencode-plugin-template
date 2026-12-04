import { Effect, Schema } from "effect"

/**
 * Plugin options, set in opencode.json(c):
 *
 *   { "plugins": [{ "package": "opencode-my-plugin", "options": { "salutation": "Hi" } }] }
 */
const Options = Schema.Struct({
  salutation: Schema.optionalKey(Schema.String),
})

export type Options = typeof Options.Type

export const DEFAULT_SALUTATION = "Hello"

/** Values from the config are unknown until validated here. */
export const decodeOptions = (input: unknown) =>
  Schema.decodeUnknownEffect(Options)(input).pipe(
    Effect.map((options) => ({ salutation: options.salutation ?? DEFAULT_SALUTATION })),
  )
