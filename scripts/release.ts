// Bumps one package's version, then commits and tags it as `<name>@v<version>`.
// Usage: bun run release <package-name> <patch|minor|major|x.y.z>
import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const [name, bump] = process.argv.slice(2)
if (!name || !bump) {
  console.error("usage: bun run release <package-name> <patch|minor|major|x.y.z>")
  process.exit(1)
}

const glob = new Bun.Glob("packages/*/package.json")
let dir: string | undefined
let manifest: { name: string; version: string } | undefined
for (const rel of glob.scanSync({ cwd: root })) {
  const candidate = JSON.parse(readFileSync(join(root, rel), "utf8"))
  if (candidate.name === name) {
    dir = rel.replace(/\/package\.json$/, "")
    manifest = candidate
    break
  }
}
if (!dir || !manifest) {
  console.error(`no package named ${name} in packages/`)
  process.exit(1)
}

const version = nextVersion(manifest.version, bump)
const file = join(root, dir, "package.json")
writeFileSync(file, readFileSync(file, "utf8").replace(`"version": "${manifest.version}"`, `"version": "${version}"`))

const git = (...args: string[]) => {
  const result = spawnSync("git", args, { cwd: root, stdio: "inherit" })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
git("add", join(dir, "package.json"))
git("commit", "-m", `${name}@${version}`)
git("tag", "-a", `${name}@v${version}`, "-m", `${name}@${version}`)

console.log(`\nTagged ${name}@v${version}. Publish with:\n  git push --follow-tags`)

/** Accepts `patch`/`minor`/`major`, or an explicit `x.y.z`. */
function nextVersion(current: string, increment: string): string {
  if (/^\d+\.\d+\.\d+$/.test(increment)) return increment
  const [major, minor, patch] = current.split(".").map((part) => Number.parseInt(part, 10))
  if (increment === "major") return `${major + 1}.0.0`
  if (increment === "minor") return `${major}.${minor + 1}.0`
  if (increment === "patch") return `${major}.${minor}.${patch + 1}`
  throw new Error(`unknown increment: ${increment} (use patch, minor, major or x.y.z)`)
}

