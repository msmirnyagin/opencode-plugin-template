// Runs inside the temporary project created by check-pack.ts.
import process from "node:process"

const name = process.argv[2]
const { default: plugin } = await import(name)

if (typeof plugin.id !== "string" || typeof plugin.effect !== "function") {
  throw new Error("expected a plugin with id and effect, got: " + JSON.stringify(plugin))
}

console.log("packed plugin loads:", plugin.id)
