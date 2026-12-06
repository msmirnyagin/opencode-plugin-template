// Resolves the package a release tag points at. A tag is `<package-name>@v<version>`,
// for example `opencode-my-plugin@v0.2.0`. Prints `dir=` and `name=` lines for
// `$GITHUB_OUTPUT`, and fails when the tag matches no package or disagrees with its version.
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dir, "..")
const tag = process.argv[2] ?? ""
const match = tag.match(/^(.+)@v([^@]+)$/)
if (!match) {
  console.error(`tag ${tag} is not <package-name>@v<version>`)
  process.exit(1)
}
const [, name, version] = match

const glob = new Bun.Glob("packages/*/package.json")
let dir: string | undefined
let actual: string | undefined
for (const rel of glob.scanSync({ cwd: root })) {
  const manifest = JSON.parse(readFileSync(join(root, rel), "utf8"))
  if (manifest.name === name) {
    dir = rel.replace(/\/package\.json$/, "")
    actual = manifest.version
    break
  }
}
if (!dir) {
  console.error(`no package named ${name}`)
  process.exit(1)
}
if (actual !== version) {
  console.error(`tag says ${version}, but ${name} is ${actual}`)
  process.exit(1)
}
console.log(`dir=${dir}`)
console.log(`name=${name}`)

