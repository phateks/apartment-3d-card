# Apartment 3D Card

A Home Assistant Lovelace card that shows a realistic 3D model of the apartment and lets you control it by touching the objects in it: ceiling lamps, the desk lamp, the bedside lamps, the ceiling fan and both TVs.

- **Tap** an object to toggle it. Tapping the floor or a wall toggles that room's main light.
- **Long-press** an object to open the room panel, with dimming and every device in the room. Long-press a TV to open its more-info dialog.
- **Tap the boiler** to open the EBusD-ClasONE card. **Tap the electrical panel** to open the Energy-Flow card.
- **The light follows the real sun position and weather**: shadows move during the day, clouds soften the light and rain or snow falls outside.
- **Status chips under the title**, in rows of up to three: indoor average, lights on, boiler and power, plus your own chips, each opening its entity, a card of your choice, or toggling something. Full cards can go below them.
- **Weather panel** in the top-right corner: current weather and today's high/low.
- **Each room** shows its temperature and humidity, plus a warning when a window is open.

The scene runs in a same-origin iframe (`scene.html`, three.js r128). The card passes it the states and carries out the commands it sends back.

## Install

### HACS (custom repository)
1. In HACS, open **⋮ → Custom repositories**, add this repository's URL and choose type **Dashboard**.
2. Install **Apartment 3D Card**. HACS adds the resource `/hacsfiles/apartment-3d-card/apartment-3d-card.js`.

### Manual
Copy everything in `dist/` to `/config/www/apartment-3d-card/`, then add this resource:

```
/local/apartment-3d-card/apartment-3d-card.js?v=1.6.0
```

`scripts/deploy-ha.sh` does the copy over SSH.

The four files in `dist/` have to stay together. The card loads `scene.html`, `three.min.js` and `OrbitControls.js` from the folder it was loaded from.

## Configuration

Use the visual editor, or YAML. Every key is optional; see [`docs/config-example.yaml`](docs/config-example.yaml).

| Key | Description |
| --- | --- |
| `title` | Title shown on the model |
| `height` | `75vh` by default. In a Sections view the card fills its grid cell. |
| `entities.<device>` | Entity for each object in the model: `living`, `ambient`, `kitchen`, `dining`, `counter`, `hall`, `bath`, `bed1`, `desk`, `bed2`, `bedside`, `fan`, `tv_living`, `tv_bed2`. An empty value shows the object as "in progress". |
| `temperatures`, `humidity` | Sensor per room: `living`, `hall`, `bed1`, `bed2`, `bath` |
| `windows` | Contact sensors for `bed1` and `bed2` |
| `wake` | Wake-on-LAN button, script or switch per TV, used when the TV can't be turned on directly |
| `weather_entity`, `outdoor_temp`, `power`, `energy`, `sun_entity` | Sensors for the status chips and the sky |
| `boiler` | `flow`, `flame` and `power` sensors for the boiler chip |
| `north_offset` | Rotates the sun around the model, in degrees |
| `chip_rows` | Chips under the title, in rows of at most 3. A row is a list; each item is a built-in (`indoor`, `lights`, `boiler`, `power`) or your own chip: `entity` (the value shown), optional `name`, `icon`, and `tap`: `entity` (more-info, optionally of `tap_entity`), `card` (opens `card`, any Lovelace card config), `toggle`, `navigate` (`navigation_path`) or `none`. Older `chips` / `hide_chips` configs still work and are converted by the editor. |
| `weather_panel` | `false` hides the weather panel in the top-right corner (current weather, today's high/low, humidity, wind and precipitation from `weather_entity`; collapses to a pill on narrow cards) |
| `cards`, `cards_width` | Lovelace cards placed under the chips |
| `popups.boiler`, `popups.panel` | Card configs opened by the boiler and the electrical panel |

### Layout
- **Panel view** (one card): the model fills the screen. This is the best fit for a wall tablet.
- **Sections view**: the card spans the full width and fills its cell. Set the height through the card's rows on the Layout tab.
- **Masonry view**: set `height`, for example `600px`.

## Development

```bash
npm install
npm test        # scene smoke test (three.js in Node) and card/editor tests (jsdom)
```

To preview the scene without Home Assistant, serve `dist/` with any static server and open `scene.html`. It runs in demo mode.

## Releasing

1. Add a `## vX.Y.Z` section to `CHANGELOG.md` and push to `main`.
2. Run the **Release** workflow, either from GitHub Actions → Release → Run workflow, or with `gh workflow run release.yml -f version=X.Y.Z`.

The workflow writes the version into the card, runs the tests, commits the change, tags it and publishes a GitHub release that uses the changelog section as its notes. HACS picks up the new release.

Don't change `A3D_VERSION` by hand.

## License

MIT. three.js r128 is MIT, © Three.js Authors.
