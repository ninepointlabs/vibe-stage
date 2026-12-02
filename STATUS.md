# Status

## 2 December 2026: Settings > About (Dogear model) and the version question

Branch `feat/about-screen`. No tag, no release, no version bump.

### What shipped

- `lib/About.js`: the facts and text (name, tagline, Nine Point Labs, Solfa credit, Created, support address, privacy statement), plus the helpers that read the version from `manifest.json` and the license from `LICENSE`, build Built with, the version details and the `mailto:`. Kept out of QML so node can test it.
- `views/SettingsView.qml`, section About, upgraded in place: icon, name, tagline, `Version {manifest version}`; Made by (Nine Point Labs, "Built on Solfa by SirAllap (September 2026)"); Created; License (`MIT License, © 2026 SirAllap`, read from `LICENSE`) with Read it / Hide and a scrollable reader that starts hidden every time About opens; Support with Email (`mailto:`, subject `Vibe Stage {version}`, body only the `--` signature with the version details) and Copy (the address only); Privacy; Built with (Quickshell, Qt, Python) and the **engine line kept** (`YouTube Music engine: Chrome/…`, fetched once per visit as before); Copy version details with a "copied" notice. ↑↓ and Enter reach every button; a click does the same; Esc goes back as for every Settings section. The section scrolls, and follows the keyboard and the opened license.
- The hardcoded `"0.1.0"` fallback is gone: About reads `manifest.json` itself (`unknown` if it cannot).
- `bin/vibe-stage-bridge` `hello` now also reports its Python version (`Service.qml` keeps it as `pythonVersion`) for Built with. No new network calls.
- `views/SettingsView.qml` now reaches the shell palette as `Commons.Color` (see "Open" below for why).
- Tests: new `tests/about.test.cjs` (in `tests/run-all.sh`); `tests/test_settings.py` and `tests/qml/SettingsScene.qml` drive the real About section (texts, keyboard and click, reader reset, Email/Copy recorded, never a real mail app or clipboard).

### Created: October 2026

The repo's first commit is Solfa's (`c4be4d7`, 2026-09-25, SirAllap). Vibe Stage as this product, under this plugin id, starts with the fork commit `61c055a` (2026-10-04), which is where the id became `ninepointlabs.vibe-stage`. About shows **October 2026** as Created and credits Solfa's September 2026 origin under Made by. `tests/about.test.cjs` checks Created against the first commit that put `"id": "ninepointlabs.vibe-stage"` in `manifest.json` (a plain `git log --reverse` would give September, Solfa's date), and checks that the credit names the first commit's month.

### Version: 0.1.0 (decided)

Evidence checked in the repo:

- `manifest.json` `"version": "0.1.0"`; `lib/Model.js` `CODE_VERSION = "0.1.0"` (tested equal); `bin/vibe-stage-bridge` reads the version from `manifest.json` ("the one source of truth").
- Commit `61c055a` changed, in one commit, the id `io.github.sirallap.solfa` -> `ninepointlabs.vibe-stage`, the name, and the version `1.1.0` -> `0.1.0` (manifest and `CODE_VERSION` together). That is a deliberate reset for a new plugin, not a slip.
- Tags: the checkout **does** have tags, `v1.0.0`, `v1.0.1`, `v1.0.2`, `v1.1.0` (the brief said none). All four point at SirAllap's Solfa commits from 25 Sep to 2 Oct 2026, before the fork, and none is on `origin` (`git ls-remote --tags origin` is empty). `ninepointlabs/vibe-stage` has no GitHub releases. So no Vibe Stage version was ever published as 1.x.
- `CHANGELOG.md` 1.0.0 to 1.1.0 describe Solfa only (Solfa's History tab, "Start Solfa", and so on).
- `bin/audible-bridge` `VERSION = "0.1.0"`: added in the fork commit, sent in the Audible bridge's `hello`, and read by nothing (`lib/AudibleSource.qml` and `Service.qml` never look at it). It already agrees, so it is left as is; `tests/about.test.cjs` now keeps it equal to the manifest.

Conclusion: Vibe Stage is **0.1.0**. Going back to 1.1.0 would claim Solfa's release line for a different plugin id. Changes: `CHANGELOG.md` gets a `Vibe Stage 0.1.0 (4 October 2026)` section, built from the fork commit and the commits after it, plus an `Unreleased` entry for this About work. The 1.x entries now sit under "Solfa history (before the fork)" as `Solfa 1.x.y`. The manifest stays 0.1.0, and About shows 0.1.0 from the manifest. The local Solfa tags were left alone; nothing was tagged or released.

### Tests

`PATH=/usr/bin:$PATH tests/run-all.sh` (isolated HOME/XDG, `SOLFA_TEST=1`). Everything passed except `qml`, which fails the same way on `main` (see Open). Node: parse 21, agent 45, model 45, about 7 (new), 0 failures. Python: bridge 148, paths 5, render 3, hit-targets 16, bridge-socket 3, audible-source 6, audible-panel 6, closed 2, settings 30 (5 new About tests and the existing one updated, none skipped), account-state 9, signin-card 4, panel-settings 8, widget-move 8, all OK. `omarchy plugin validate .` ok. Note: run it with `PATH=/usr/bin:$PATH` on this machine. The mise shims for `python3`/`node` refuse to run under the isolated `HOME` because the mise config is "not trusted" there, which fails every Python suite before it starts.

### Open

- **Qt 6.12 shadows the shell's `Color` singleton.** With qt6-declarative 6.12 (installed here 18 Oct 2026), a bare `Color` in plugin QML resolves to Qt's own `QQuickColor`, so `Color.foreground`, `Color.accent` and `Color.popups.background` are undefined and the views fall back to black on white. This shows in every offscreen render here (the test scenes included). It was not checked in the live shell, but it uses the same Quickshell and Qt. Omarchy's own shell and plugins use `import qs.Commons as Commons` / `Commons.Color`. This change fixes `views/SettingsView.qml` only (the About screenshots needed it). The other 15 Vibe Stage QML files still use a bare `Color`. That needs a follow-up, checked in the live shell.
- `manifest.json` `"author"` is still "Ninepoint Labs"; About says "Nine Point Labs" as the brief requires. Not changed here.
- `qml` (qmllint) fails on `main` too, with the same 13 warnings in `BarWidget.qml`, `Panel.qml`, `views/DetailView.qml` and `views/SearchView.qml` (newer qmllint rules). None are in files this change touches, and the output is byte-identical on `main` and this branch. Not fixed here.
- `bridge` `test_start_state_applies_once_on_a_fresh_launch` failed once, in a run made while a headless render was going on at the same time. It passed on `main` and on the final run of this branch. It looks timing-sensitive.
