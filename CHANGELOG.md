# Once in Ukraine - Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- Initial project setup
- First draft of SVG map of Ukraine integrated into index page, not appearing yet
- Started drafting some notes
- Added placeholder for references
- Reorganised header, central divs, and footer
- Fixed header, central divs, and footer to have the header stick, the divs scrolling and the footer on the bottom
- Added Ukrainian flag in the title
- Higher res map, region borders, and Kyiv City district
- Added multiple orc sketches, with relative positionings and scales
- Moved all JS code to separate js scripts
- Making the orcs move with an animation
- Add tank svg
- modified code logic to add sketches separately, and handle the movement in a single JS script
- introduced leaflet, centered on Kyiv
- may continue w/ tutorial of Leaflet, which is so much better than anything else for the maps
- added python venv for python server: python -m http.server 8000
- moved Leaflet map to dedicted JS script
- moved all CSS to a stylesheet, and divided it by sections
- reorganised index.html
- added citation injection via JS, from JSON database
- added Rust compilation for citation injection
- fixed SVG icons injection on the index, with also rotation and flipping
- fixed SVG icons fitting inside the viewBox
- added SVG icons for flags
- added colored GeoJSON on Ukraine oblasts
- experimenting w/ download of occupied parts of Ukraine from DeepState
- add GitHub action to automate download from DeepState map
- add enemy icon downloads, and classification, via automated GitHub action
- enemy icons automatically added as SVG icons on the leaflet map
- enemy icons, tanks and orcs fixed to polished SVG
- add control scale and min level of zoom to Leaflet map
- a few new SVG icons
- better css box for news, and added liberated Ukraine shaded area
- almost finished polishing SVG icons, removed Rust part, added first draft for the legend
- started adding page about kremlin lies
---

## [0.1.0] - YYYY-MM-DD

### Added
TBD

---

*Format tip: Use this template for new entries:*

```markdown
## [Version] - YYYY-MM-DD

### Added
- New feature 1
- New feature 2

### Changed
- Changed behavior or improvement

### Fixed
- Bug fix description

### Removed
- Deprecated feature removal
```
