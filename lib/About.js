.pragma library

// About.js — facts and text for Settings > About (views/SettingsView.qml),
// kept out of QML so node can check them (tests/about.test.cjs): the version
// against manifest.json, the license against LICENSE, Created against git,
// and the privacy text against every host the plugin's code can reach.
//
// The version comes from manifest.json and the license from LICENSE at run
// time, so neither is copied here and neither can drift from the real file.

var NAME = "Vibe Stage"
var TAGLINE = "YouTube Music, Pocket Casts and Audible in one bar chip, with a tab for each source. Keyboard-first."
var ORGANIZATION = "Nine Point Labs"
// Vibe Stage is a fork of Solfa; LICENSE is still Solfa's (SirAllap's).
var CREDIT = "Built on Solfa by SirAllap (September 2026)"
// The Vibe Stage fork, not Solfa's first commit (2026-09-25, credited above).
var CREATED = "October 2026" // fork commit 61c055a: 2026-10-04
var SUPPORT_EMAIL = "help@ninepointlabs.com"

// Must stay true to what the plugin does. Network: bin/vibe-stage-bridge
// (the engine on music.youtube.com, Google sign-in and sign-out, cover art
// hosts), engine/agent.js (runs inside the YouTube Music page),
// bin/pocketcasts-bridge (API_HOST, SHOW_HOSTS, ART_HOST_RE, episode audio
// from any http(s) host) and bin/audible-bridge (the `audible` package:
// Amazon sign-in and device registration, Audible's API). Files: the engine
// profile, Pocket Casts' auth.json, Audible's audible-auth.json, shell.json.
// tests/about.test.cjs fails when a host in the code is not named here.
var PRIVACY = "No telemetry and no Nine Point Labs servers: Vibe Stage talks only to the services you use it with.\n\n"
  + "YouTube Music plays in a hidden Chromium-family browser (the engine) on music.youtube.com, which loads what "
  + "that page loads, as any browser would. Signing in and out goes through accounts.google.com, Google's cookie "
  + "question through consent.youtube.com and www.youtube.com, and cover art comes from i.ytimg.com, "
  + "lh3.googleusercontent.com, yt3.googleusercontent.com, lh3.ggpht.com and yt3.ggpht.com.\n\n"
  + "Podcasts use api.pocketcasts.com with your Pocket Casts login, podcast-api.pocketcasts.com, "
  + "podcasts.pocketcasts.com and cache.pocketcasts.com for episode lists, and static.pocketcasts.com for artwork; "
  + "episodes stream in mpv from wherever each show hosts its audio.\n\n"
  + "Audiobooks use the audible package: it signs in at www.amazon.<marketplace> and registers a device through "
  + "api.amazon.<marketplace>, and your library, each book's license and your listening position go through "
  + "api.audible.<marketplace>; books stream in mpv from Audible's servers.\n\n"
  + "With Brave as the engine and its ad blocker turned on in Settings, Brave also updates its components, filter "
  + "lists included, from Brave's servers.\n\n"
  + "Kept on this computer only: the engine's browser profile with your Google sign-in "
  + "(~/.local/share/ninepointlabs.vibe-stage/engine), Pocket Casts tokens "
  + "(~/.local/state/omarchy-pocketcasts/auth.json, 0600), Audible device credentials "
  + "(~/.local/state/ninepointlabs.vibe-stage/audible-auth.json, 0600), cover art caches "
  + "(~/.cache/ninepointlabs.vibe-stage, ~/.cache/omarchy-pocketcasts/art) and your settings "
  + "(~/.config/omarchy/shell.json). Passwords are never stored."

// "0.1.0" from manifest.json's text, or "" when it can't be read.
function manifestVersion(text) {
  try {
    var v = JSON.parse(String(text || "")).version
    return typeof v === "string" && /^[0-9A-Za-z.+-]{1,32}$/.test(v) ? v : ""
  } catch (e) {
    return ""
  }
}

// "MIT License, © 2026 SirAllap" from LICENSE's text: its first line plus
// its copyright line, as written there.
function licenseSummary(text) {
  var lines = String(text || "").split("\n")
  var name = ""
  var holder = ""
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim()
    if (line === "") continue
    if (name === "") name = line
    var m = /^Copyright\s+(?:\(c\)|©)\s*(.+)$/i.exec(line)
    if (m) { holder = "© " + m[1]; break }
  }
  return holder ? name + ", " + holder : name
}

// LICENSE with one line per paragraph, so it wraps to the view's width.
function licenseBody(text) {
  var paras = String(text || "").replace(/\r/g, "").split(/\n\s*\n/)
  var out = []
  for (var i = 0; i < paras.length; i++) {
    var p = paras[i].split(/\s+/).join(" ").trim()
    if (p !== "") out.push(p)
  }
  return out.join("\n\n")
}

// Highest minor version `has(major, minor)` accepts, as "major.minor"
// (Quickshell.hasVersion / hasQtVersion only answer yes or no), or "".
function probedVersion(has, major) {
  if (typeof has !== "function" || !has(major, 0)) return ""
  var minor = 0
  while (minor < 99 && has(major, minor + 1)) minor++
  return major + "." + minor
}

// { quickshell, qt, python } -> "Quickshell 0.3, Qt 6.11, Python 3.14.0".
function builtWith(v) {
  var out = []
  if (v && v.quickshell) out.push("Quickshell " + v.quickshell)
  if (v && v.qt) out.push("Qt " + v.qt)
  if (v && v.python) out.push("Python " + v.python)
  return out.length ? out.join(", ") : "Quickshell, Qt and Python"
}

// The YouTube Music engine's browser, as the engine reports it
// ("Chrome/142.0.7444.59"), or why there is none.
function engineLine(product) {
  return "YouTube Music engine: " + (product || "not running")
}

// Version details to paste into a support email.
function details(version, v, engine, desktop) {
  return NAME + " " + (version || "unknown version") + "\n"
    + builtWith(v) + "\n"
    + engineLine(engine) + "\n"
    + (desktop || "unknown desktop")
}

function mailto(version, detailText) {
  return "mailto:" + SUPPORT_EMAIL
    + "?subject=" + encodeURIComponent(NAME + " " + (version || ""))
    + "&body=" + encodeURIComponent("\n\n--\n" + detailText)
}
