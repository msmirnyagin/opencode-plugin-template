// Packs the plugin, installs the tarball into a temporary project and imports it,
// the way OpenCode installs and loads a published package. Run with `bun run check:pack`.
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const dir = mkdtempSync(join(tmpdir(), "opencode-plugin-pack-"))

/** Runs a command, forwards its stderr and returns trimmed stdout, printing it unless it is captured. */
const run = (cmd: string[], cwd: string, capture = false) => {
  const result = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "inherit" })
  if (result.exitCode !== 0) throw new Error(`${cmd.join(" ")} exited with code ${result.exitCode}`)
  const output = result.stdout.toString().trim()
  if (!capture) console.log(output)
  return output
}

try {
  const tarball = run(["bun", "pm", "pack", "--destination", dir, "--quiet"], root, true)
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "consumer", private: true, type: "module" }))
  // Bun installs the peer dependencies next to the plugin, as the host provides them at runtime.
  run(["bun", "add", tarball], dir)
  copyFileSync(join(root, "scripts", "check-packed-entry.ts"), join(dir, "check.ts"))
  run(["bun", "check.ts", pkg.name], dir)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
