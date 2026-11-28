# Opening the Power BI report

`PerthMetronetReach.pbip` is a Power BI Project: the report (`PerthMetronetReach.Report`, PBIR format) and the semantic model (`PerthMetronetReach.SemanticModel`, TMDL) saved as text, so the repo can show every change. Power BI Desktop opens it like a `.pbix`.

## What you need

- Power BI Desktop for Windows, a recent version (2026). If Desktop is older than about mid 2025, turn on **File, Options and settings, Options, Preview features, Power BI Project (.pbip) save option** and **Store reports using enhanced metadata format (PBIR)**, then restart Desktop.
- The repo folder on the Windows machine.

## Open it

1. In Windows, open File Explorer and go to the repo's `powerbi` folder.
2. Double-click `PerthMetronetReach.pbip`, or in Desktop: **File, Open report, Browse reports**, file type *Power BI project files (\*.pbip)*.
3. The visuals are empty the first time. Select **Refresh** on the Home ribbon.
   - By default the data is read from the repo's public copy on GitHub (`DataFolder` is `https://raw.githubusercontent.com/cjmuldoon/plotlay-perth-metronet-reach/main/data/`). If Desktop asks how to connect, choose **Anonymous** and **Connect**.
   - To read the files on disk instead: **Home, Transform data, Edit parameters**, set `DataFolder` to the full path of the repo's `data` folder **ending with a backslash**, then **OK** and **Apply changes**.
   - If Desktop warns about privacy levels, choose **Ignore privacy levels** for this file (all sources are public open data) or set them to Public.
4. Check the numbers (below).

If the report was updated while open, close Power BI and reopen the .pbip rather than using Apply external changes.

## Check the numbers after Refresh

After **Refresh**:

| Where | Should read |
|---|---|
| Card: Residents newly within 45 min | 21,889 |
| Card: No longer within 45 min | 120,844 |
| Card: Within 45 min in 2026 | 559,743 |
| Suburb bars, first and last | Riverton 8.8, Bicton 6.0 |
| Map, hovering "5 to 10 min slower" | 160.83 km², 305,598 residents |

## The model

- `Classes` (`data/classes.csv`): one row per class of change.
- `Within` (`data/within.csv`): residents and land within 15, 30, 45 and 60 minutes in each year.
- `Suburbs` (`data/suburbs.csv`): one row per suburb with at least 200 residents.
- `Checks` (`data/checks.csv`): the same comparison run other ways (another window, the other direction, trains or buses only, the best trip).

## The map

- **Shape Map.** The custom map is saved inside the report, a copy of `data/change.topojson` keyed by `key`. Red is slower, blue is quicker, pale is about the same. The saved file also carries context: ABS suburbs round the change in a pale ground tone.
- If the map shows the United States, or comes up empty: select the map, **Format visual**, **Visual**, **Map settings**, **Map type: Custom map**, **Add map type**, choose `..\data\change.topojson`, then drag the fields back: Location `Classes[key]`, Color saturation `[Colour value]`. If the Shape Map is not in the Visualizations pane, turn it on in **File, Options and settings, Options, Preview features, Shape map visual** and restart Desktop.

## What the numbers are

Worked out from two of the Public Transport Authority of Western Australia's timetables and the OpenStreetMap walking network: the trips as scheduled, not as they ran. Nothing here is about crowding, late running or how people changed their travel. Residents are the people who live where the trip changed (2021 Census), not passengers. See the README.
