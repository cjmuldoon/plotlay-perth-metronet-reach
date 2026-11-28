# The data

`data/` is under the Open Database Licence 1.0 (`../LICENSE-DATA`), because the travel times are made from the
OpenStreetMap walking network. The one exception is `suburbs.geojson`, which is the ABS's outlines and stays under
CC BY 4.0. The timetables and the Census counts the rest was made from keep their own credits (`../NOTICE`).

One comparison: the timetable for Wednesday 2 December 2026 (GTFS of 26 November 2026) against Wednesday
21 September 2022 (GTFS of 15 September 2022). Every figure is about one trip: by public transport and on foot **to**
Perth Station, arriving between 08:00 and 09:00, the median over the arrival minutes, per 150 m cell. The change is in
whole minutes of that median, so a change under 2 minutes counts as about the same. The timetables are the trips as
scheduled, not as they ran.

| File | Rows | What |
|---|---:|---|
| `classes.csv` | 11 | One row per class of change: `key`, `class` (its name), `minutes_slower` (the class's lower bound in minutes; negative for quicker), `step` (its place on the colour scale, 5 for the most slowed to -5 for the most quickened), `km2`, `residents` |
| `within.csv` | 4 | Residents and land within 15, 30, 45 and 60 minutes of Perth Station in each year: `minutes`, `residents_2022`, `residents_2026`, `km2_2022`, `km2_2026` |
| `checks.csv` | 6 | The same comparison run other ways, residents within 45 minutes: `case`, `case_name`, `within45_2022`, `within45_2026`, `change`, `newly_within`, `no_longer`, `trips_2022`, `trips_2026` (trips in the hours read). `trains_only` and `buses_only` leave the other mode out; `best_trip` takes each place's quickest arrival instead of the median |
| `train_times.csv` | 5 | Median timetabled running time of the trains arriving 07:00 to 09:00 on each Wednesday: `line`, `from`, `to`, `minutes_2022`, `minutes_2026`, `change` |
| `suburbs.csv` | 264 | One row per suburb with at least 200 residents, most slowed first: `code` (ABS suburb and locality code, 2021), `suburb`, `residents`, `residents_slower` (in a cell 2 minutes or more slower), `before_min`, `after_min` (the median trip in 2022 and 2026 averaged over the suburb's residents within 60 minutes), `change_min` (the average change), `at_least` (yes where some residents move across the 60 minute edge, so the true change is at least this), `within_60_before`, `within_60_after` (the share of residents within 60 minutes, 0 to 1) |
| `change.geojson` | 1871 | The change by class (WGS84), one feature per part: `class_id`, `key`, `change` (the class name), `minutes_slower`, `step`, `area_km2` and `residents` (both for the whole class, repeated on each of its parts) |
| `change.topojson` | | The same shapes, one per class, keyed by `class_id` (property `key`), for Power BI's Shape Map |
| `bands.geojson` | 804 | Where Perth Station is within 15, 30, 45 and 60 minutes in each year: `year`, `minutes`, `band` |
| `numbers.json` | | Every figure of the showcase: the place and the window, the two timetables read (trips by train line), the classes, the residents within 15 to 60 minutes, those newly and no longer within 45 minutes (`at45`), and the suburbs most quickened and most slowed (at least 500 residents) |
| `suburbs.geojson` | 385 | ABS suburbs and localities round Perth, simplified to about 40 m, for the notebook's map: `code`, `suburb`. Australian Bureau of Statistics, CC BY 4.0 |

The classes, from `LOST` (Perth Station within 60 minutes in 2022 and not in 2026) through `S20`, `S10`, `S05`, `S02`
(20 or more, 10 to 20, 5 to 10, 2 to 5 minutes slower), `SAME` (within 1 minute), `Q02`, `Q05`, `Q10`, `Q20` (quicker
by the same steps) to `GAIN` (now within 60 minutes). A class with no cells has a row in `classes.csv` and no shape.
`km2` and `residents` count cells. The shapes keep no hole smaller than four cells, so the outlines of the large
classes close over small gaps and measure a few per cent more than `km2`.

Residents are the ABS 2021 Census counts by mesh block, spread evenly over the 150 m cells inside each mesh block.
They are the people who live where the trip changed, whether or not they travel to the city by public transport.
