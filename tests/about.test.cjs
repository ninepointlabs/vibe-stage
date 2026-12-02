// Tests for lib/About.js (Settings > About), loaded as QML would load it.
// Its facts come from the repo's own files (manifest.json, LICENSE, git
// history), and its privacy statement must name every network host the
// plugin's code can reach. Reads source files only: never starts a bridge,
// an engine, or touches any profile.
const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const { execFileSync } = require("node:child_process")

const ROOT = path.join(__dirname, "..")
const read = (name) => fs.readFileSync(path.join(ROOT, name), "utf8")
const load = (name) => {
  const ctx = {}
  vm.createContext(ctx)
  vm.runInContext(read(name).replace(/^\.pragma library\s*$/m, ""), ctx)
  return ctx
}
const About = load("lib/About.js")
const Model = load("lib/Model.js")
const manifest = JSON.parse(read("manifest.json"))

// Code lines only: whole-line comments are documentation, not behaviour.
function codeLines(text) {
  return text.split("\n").filter((l) => !/^\s*(\/\/|#|\*|\/\*)/.test(l))
}

// URLs and bare quoted host names in code lines.
const URL_HOST = /\b(?:https?|wss?):\/\/([A-Za-z0-9.${}_-]+)/g
const QUOTED_HOST = /["'`]((?:[a-z0-9-]+\.)+(?:com|net|org|io|dev|app))["'`]/g
function hostsIn(text) {
  const out = []
  for (const line of codeLines(text)) {
    for (const m of line.matchAll(URL_HOST)) out.push(m[1])
    for (const m of line.matchAll(QUOTED_HOST)) out.push(m[1])
  }
  return out
}

// Everything that runs: bridges, the launcher, the page agent, QML and JS.
function sourceFiles() {
  const out = ["bin/vibe-stage-bridge", "bin/pocketcasts-bridge", "bin/audible-bridge", "bin/vibe-stage", "install.sh"]
  for (const dir of [".", "lib", "views", "engine"]) {
    for (const f of fs.readdirSync(path.join(ROOT, dir))) {
      if (/\.(qml|js)$/.test(f) && f !== "About.js") out.push(path.join(dir, f))
    }
  }
  return out
}

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", env: { ...process.env, LC_ALL: "C" } })

test("version comes from manifest.json, and every in-repo source agrees with it", () => {
  assert.equal(About.manifestVersion(read("manifest.json")), manifest.version)
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/)
  assert.equal(About.manifestVersion("not json"), "")
  assert.equal(About.manifestVersion('{"version":"1.0 <b>"}'), "")
  assert.equal(About.NAME, manifest.name)
  assert.equal(manifest.id, "ninepointlabs.vibe-stage") // installs depend on it
  assert.equal(Model.CODE_VERSION, manifest.version)
  // audible-bridge reports its own VERSION in `hello`; kept in step.
  assert.match(read("bin/audible-bridge"), new RegExp('^VERSION = "' + manifest.version.replace(/\./g, "\\.") + '"$', "m"))
  // Settings > About reads manifest.json; no version is hardcoded there.
  assert.doesNotMatch(read("views/SettingsView.qml"), /"\d+\.\d+\.\d+"/)
  // CHANGELOG's newest release is this version, as Vibe Stage; 1.x is Solfa's.
  const releases = [...read("CHANGELOG.md").matchAll(/^## (.+)$/gm)].map((m) => m[1]).filter((h) => !/^Unreleased/.test(h))
  assert.match(releases[0], new RegExp("^Vibe Stage " + manifest.version.replace(/\./g, "\\.") + "\\b"))
  assert.match(read("CHANGELOG.md"), /^### Solfa 1\.1\.0$/m)
})

test("license summary and text come from LICENSE", () => {
  const text = read("LICENSE")
  assert.equal(About.licenseSummary(text), "MIT License, © 2026 SirAllap")
  const body = About.licenseBody(text)
  assert.ok(body.startsWith("MIT License\n\nCopyright (c) 2026 SirAllap\n\nPermission is hereby granted"))
  assert.ok(body.includes('THE SOFTWARE IS PROVIDED "AS IS"'))
  assert.ok(!body.includes("a copy\nof"), "one line per paragraph")
})

test("facts: Nine Point Labs, Solfa credited, support address", () => {
  assert.equal(About.ORGANIZATION, "Nine Point Labs")
  assert.equal(About.SUPPORT_EMAIL, "help@ninepointlabs.com")
  assert.match(About.CREDIT, /Solfa/)
  assert.match(About.CREDIT, /SirAllap/)
})

test("created: the Vibe Stage fork, with Solfa's first commit as the credited origin", (t) => {
  let fork, first
  try {
    // The commit that made this plugin ninepointlabs.vibe-stage (61c055a).
    fork = git("log", "--reverse", "--format=%h %ad", "--date=format:%B %Y", "-G", '"id": "ninepointlabs\\.vibe-stage"', "--", "manifest.json").split("\n")[0]
    first = git("log", "--reverse", "--format=%ad", "--date=format:%B %Y").split("\n")[0]
  } catch (e) {
    return t.skip("no git history here")
  }
  if (!fork) return t.skip("shallow history")
  assert.equal(About.CREATED, fork.replace(/^\S+ /, ""))
  assert.equal(About.CREATED, "October 2026")
  // Solfa's first commit (the repo's first) is credited, not used as Created.
  assert.ok(About.CREDIT.includes(first), `CREDIT should name ${first}`)
})

test("versions, details and mailto", () => {
  assert.equal(About.probedVersion((major, minor) => major === 6 && minor <= 11, 6), "6.11")
  assert.equal(About.probedVersion(() => false, 6), "")
  assert.equal(About.probedVersion(null, 6), "")
  const v = { quickshell: "0.3", qt: "6.11", python: "3.14.0" }
  assert.equal(About.builtWith(v), "Quickshell 0.3, Qt 6.11, Python 3.14.0")
  assert.equal(About.engineLine("Chrome/142.0"), "YouTube Music engine: Chrome/142.0")
  assert.equal(About.engineLine(""), "YouTube Music engine: not running")
  const details = About.details("0.1.0", v, "Chrome/142.0", "Hyprland, wayland")
  assert.equal(details, "Vibe Stage 0.1.0\nQuickshell 0.3, Qt 6.11, Python 3.14.0\nYouTube Music engine: Chrome/142.0\nHyprland, wayland")
  const url = About.mailto("0.1.0", details)
  assert.ok(url.startsWith("mailto:help@ninepointlabs.com?subject=Vibe%20Stage%200.1.0&body="))
  assert.equal(decodeURIComponent(url.split("&body=")[1]), "\n\n--\n" + details)
})

test("privacy statement names every host in the plugin's code", () => {
  // In a User-Agent string, never contacted.
  const notContacted = new Set(["github.com"])
  const found = new Set()
  for (const file of sourceFiles()) {
    for (const host of hostsIn(read(file))) {
      found.add(host)
      if (notContacted.has(host)) continue
      assert.ok(About.PRIVACY.includes(host), `${host} (${file}) is not named in About.PRIVACY`)
    }
  }
  // The scan must keep seeing each service, or it is no longer checking anything.
  for (const host of ["music.youtube.com", "accounts.google.com", "api.pocketcasts.com", "static.pocketcasts.com", "i.ytimg.com"]) {
    assert.ok(found.has(host), `expected ${host} in the code; re-check what the plugin connects to`)
  }
  assert.match(About.PRIVACY, /^No telemetry and no Nine Point Labs servers/)
  assert.doesNotMatch(About.PRIVACY, /no network/i)
})

test("privacy statement matches the Audible bridge and where things are kept", () => {
  // Audible goes through the `audible` package, whose hosts are not in this
  // repo: sign-in and device registration at Amazon, the rest at Audible.
  const audible = read("bin/audible-bridge")
  assert.match(audible, /audible\.Authenticator\.from_login\(/)
  assert.match(audible, /audible\.Client\(/)
  for (const host of ["www.amazon.<marketplace>", "api.amazon.<marketplace>", "api.audible.<marketplace>"]) {
    assert.ok(About.PRIVACY.includes(host), host)
  }
  // Episode audio can be on any host: say so.
  assert.match(read("bin/pocketcasts-bridge"), /Episode audio can live on any host/)
  assert.match(About.PRIVACY, /episodes stream in mpv from wherever each show hosts its audio/)
  // Files.
  const ytm = read("bin/vibe-stage-bridge")
  assert.match(ytm, /DEFAULT_PROFILE_DIR = .*"\.local\/share"\) \/ PLUGIN_ID \/ "engine"/)
  assert.ok(About.PRIVACY.includes("~/.local/share/ninepointlabs.vibe-stage/engine"))
  const pc = read("bin/pocketcasts-bridge")
  assert.match(pc, /xdg_home\("XDG_STATE_HOME", "\.local", "state"\), \("omarchy-pocketcasts",\)/)
  assert.match(pc, /save_state\("auth\.json", auth\)/)
  assert.ok(About.PRIVACY.includes("~/.local/state/omarchy-pocketcasts/auth.json, 0600"))
  assert.match(audible, /^AUTH_NAME = "audible-auth\.json"$/m)
  assert.ok(About.PRIVACY.includes("~/.local/state/ninepointlabs.vibe-stage/audible-auth.json, 0600"))
  assert.match(About.PRIVACY, /Passwords are never stored/)
})
