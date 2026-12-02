# Changelog

Add a `## vX.Y.Z` section here before running the Release workflow; it becomes the release notes.

## v1.8.0
- Chips under the title are arranged in rows of at most three (`chip_rows`). The editor has a "Chip-uri de sub titlu" section: add rows, add, move and remove chips, and put the built-in chips (indoor, lights, boiler, power) wherever you want.
- Each chip of your own chooses what a tap does: open the entity (or another one), open a card you paste as YAML, toggle, go to another page, or nothing. The card box only appears when "Card" is selected.
- Weather moved to a panel in the top-right corner: current conditions, feels-like, today's high/low, humidity, wind and precipitation, kept compact (no multi-day forecast) on an almost transparent background. On narrow cards it collapses to a pill that opens the panel. `weather_panel: false` hides it.
- Older `chips` / `hide_chips` configs keep working and are converted to rows by the editor.

## v1.7.4
- Room temperature and humidity are shown on wall-mounted displays that are part of the model (above the bedroom windows, under the living AC, in the bathroom and in the hall) instead of floating labels.
- An open window shows as a red "GEAM DESCHIS" band on that room's display (the glass still turns reddish).

## v1.7.3
- Boiler popup now uses the same ebusd-clasone-card config as the Dacia dashboard (offset control, slope, connection status were missing or pointed at an old entity).
- Editor: new "Carduri deschise la atingere" and "Carduri pentru calorifere și AC" sections, where each popup card config can be pasted as YAML; only cards that differ from the defaults are saved.

## v1.7.1
- 10" 4U wall rack in the living (between the TV and the entrance door, up high) with UCG Ultra, USW Ultra and the mini PC; tapping it opens the homelab-stats card (`popups.rack`).
- Popups: the close button sits above the card instead of covering its controls.

## v1.7.0
- Radiators under the boiler and under the bedroom windows: they turn a soft brick red while the room is calling for heat (visible by day and by night, without lighting the floor).
- Air conditioners on the living ambient-light wall and above the bed in bedroom 2: a light blue tint and a glowing vent while running.
- Tapping a radiator or AC opens its thermostat card (`climate_cards`, defaults taken from the Dacia dashboard); falls back to the more-info dialog if `thermostat-card` isn't installed.
- Editor: new "Calorifere și AC" section to pick the climate entity for each one.

## v1.6.0
- Visual editor: assign every light, fan and TV, room temperature/humidity, window sensors, Wake-on-LAN buttons and header sensors from a form.
- Your own chips under the title (entity, icon, label, tap: details / toggle / navigate / none); built-in chips can be hidden one by one.
- Any Lovelace cards under the chips (`cards:` in YAML, width via `cards_width`).
- Sections (grid) view support: full-width by default and fills the cell; `height` still works everywhere.

## v1.5.1
- Bedroom TV powers on via its Wake-on-LAN button.

## v1.5.0
- Bedroom 2: ceiling lamp and ceiling fan are separate objects, each with its own tap target.
- Stricter tap zones: tapping a wall acts on the room on the visible side; ambiguous wall tops do nothing.
- Ceiling lamps in hall, bathroom and bedrooms are directly tappable.

## v1.4.0
- Day/night button removed: light, shadows and sky follow the real sun position and the weather (clouds, rain and snow particles).
- Status chips under the title: weather, indoor average, lights on (with "turn all off"), boiler, power and energy today.
- Configurable title.

## v1.3.0
- Lights no longer leak through walls: shadow-casting spots, room-clipped light pools, directional desk/bedside/TV light.

## v1.2.x
- Both TVs bound to Home Assistant; power on through Wake-on-LAN when the TV can't be turned on directly.
- Boiler opens the EBusD-ClasONE card, the electrical panel opens the Energy-Flow card.

## v1.0.0 – v1.1.0
- Realistic 3D apartment (walnut parquet, tiled bathroom, furniture), tap objects to toggle, long-press for the room panel, temperature and humidity per room.
