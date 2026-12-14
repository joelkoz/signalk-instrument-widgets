# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.0]

### Added
- **Refresh** widget: reloads the whole chartplotter page, for helm touch
  screens and kiosk displays that have no refresh key. Tap it once to arm it,
  then tap again within 3 seconds to reload, so a stray touch can't throw away
  what you were doing on the chart. It needs a chartplotter that supports
  reloading (Freeboard-SK with plotter-extension `ui.reload` support); on one
  that doesn't, it says "Not supported by this plotter" and the other widgets
  work as before.

## [1.2.0]

### Added
- The configuration panel is built for touchscreens. Quick picks (SOG, STW,
  COG, HDG, depth, wind, air pressure, temperatures) set a widget up with one
  tap and fill in its empty labels. Each uses the best matching path your
  server has, such as depth below the keel, then the transducer, then the
  surface.
- Any other path is picked by tapping through its groups, with the current
  reading beside each one. A path the server has not seen yet can be typed.

### Changed
- Units are buttons, and minimum, maximum and decimals have + and − buttons.
  Minimum and maximum can still be typed. Save and Cancel stay visible while
  the panel scrolls. Existing widgets keep their settings.
- A gauge's minimum must be below its maximum before it can be saved.

### Fixed
- The gauge, meter and switch show "Not configured" when no path is set, even
  if they still have a label.

## [1.1.0]

### Changed
- Declare the `signalk-category-plotter-extensions` App Store category, so the
  plugin is listed under "Plotter Extensions" and is discoverable by plotter
  hosts that search npm for installable extensions. No code change.

## [1.0.0]

### Changed
- Build against `signalk-plotterext-bus` `^0.10.0` (was `^0.5.0`), picking up the
  `routes`, `charts`, `nightMode` and reverse-embedding additions to the API. The
  widgets use only the core client surface, so the bundled output is unchanged.

### Fixed
- Reference the `signalk-plotterext-bus` build dependency by its published npm
  version instead of a local `file:` path, so the project installs, builds, and
  tests cleanly from a fresh clone (it previously only resolved against a
  sibling working copy). The committed lock file still recorded the local path,
  which broke `npm ci` on every CI run.
- The build script logs progress to stderr rather than stdout. npm 10 runs
  `prepare` during `npm pack` even under `--ignore-scripts`, so stdout output
  corrupted the JSON that the plugin-CI package check parses.

### Added
- SignalK plugin-CI workflow (`.github/workflows/signalk-ci.yml`) that runs the
  shared cross-platform test matrix.
- `LICENSE` (MIT), matching the license already declared in `package.json`.
- This changelog.

## [0.5.2]

### Added
- App icon and app-store screenshot.

### Changed
- README rewritten to be user-facing.
- Removed the plugin from the webapps menu — it is a chart-plotter extension
  (plotterExtensions), not a standalone web app.

## [0.5.0]

### Added
- Initial release: gauge, meter and switch instrument widgets for Signal K
  chartplotters that support the `plotterExtensions` resource type. Registers a
  read-only plotterExtensions provider and serves widget assets.
