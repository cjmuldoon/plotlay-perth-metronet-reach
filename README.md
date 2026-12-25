# Did Perth's new train lines bring the city closer? The trip to Perth Station, 2022 and 2026

Between September 2022 and December 2026 Perth opened the Airport line, the Yanchep extension, the Ellenbrook line and the Thornlie-Cockburn link, and took the Armadale line on to Byford. The Public Transport Authority of Western Australia publishes its whole timetable as a GTFS file, and an archived copy from September 2022 survives, so the morning trip from every part of Perth to Perth Station can be worked out the same way on both and compared: a Wednesday, arriving between 8 and 9 am. **Live version, with an interactive map:** [getplotlay.com/showcase/perth-metronet-reach](https://www.getplotlay.com/showcase/perth-metronet-reach/)

![The change in the morning trip to Perth Station, 2026 against 2022](visuals/map_change.png)

On the timetables, **21,889 residents came within 45 minutes of Perth Station, and 120,844 who were within 45 minutes in 2022 no longer are.** Within 45 minutes went from 658,698 residents to 559,743. The losses come mostly from two changes to existing services: the reshaped bus network south of the river, with fewer direct buses to Elizabeth Quay, and slower peak running times on existing train lines. Going the other way, leaving Perth Station 7 to 9 am, the two years are **about level**: 752,370 and 748,603 residents within 45 minutes.

[Plotlay](https://www.getplotlay.com) worked out the travel times with its own public transport engine: the two timetables (GTFS), the OpenStreetMap walking network, and residents from the 2021 Census mesh blocks. The timetables are the trips as scheduled, not real trips, and the model is indicative.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=perth-metronet-reach)

## The two timetables

- **2022.** The GTFS as archived by the Internet Archive on 15 September 2022, read for Wednesday 21 September 2022, a school-term day: 6,027 trips between 6:00 and 10:15 am. Train lines: Joondalup Line, Mandurah Line, Fremantle Line, Armadale Line, Midland Line, Thornlie Line. The Airport line is in the file but had no trips yet.
- **2026.** The GTFS built 26 November 2026, read for Wednesday 2 December 2026: 7,460 trips in the same hours. Train lines: Yanchep Line, Mandurah Line, Fremantle Line, Thornlie-Cockburn Line, Armadale Line, Midland Line, Airport Line, Ellenbrook Line.
- **Checked against the printed timetables.** 5 trips were looked up in the timetable PDFs of the time and match the files to the minute.

## Where it got quicker and where it got slower

Each suburb's figure is the average over its residents (2021 Census, by mesh block), for suburbs with at least 500. The quicker ones are mostly in the north-east, around the new Ellenbrook line.

| Quicker | Residents | 2022 (min) | 2026 (min) | Change (min) |
|---|---:|---:|---:|---:|
| Morley | 22,351 | 51.0 | 44.9 | at least **−6.5** |
| Noranda | 7,986 | 54.7 | 50.8 | **−6.0** |
| Kiara | 1,763 | 50.6 | 46.4 | **−4.4** |
| Maylands | 13,075 | 30.8 | 26.8 | **−4.1** |
| Beechboro | 9,076 | 53.3 | 51.1 | **−4.1** |

The slower ones are mostly south of the river, where the buses that ran to Elizabeth Quay were replaced by routes that feed the train (routes 506 to 509 and 179 in 2022; 200 to 203 and 925 in 2026), and in the northern suburbs, where the trains to the city now take longer.

| Slower | Residents | 2022 (min) | 2026 (min) | Change (min) |
|---|---:|---:|---:|---:|
| Riverton | 6,047 | 43.7 | 52.6 | **+8.8** |
| Aubin Grove | 6,804 | 45.8 | 53.8 | **+7.9** |
| Shelley | 4,736 | 46.0 | 53.6 | **+7.7** |
| Hammond Park | 6,991 | 45.0 | 52.4 | **+7.3** |
| Parkwood | 5,992 | 50.5 | 58.3 | **+7.2** |
| Willetton | 19,235 | 42.8 | 49.5 | **+6.7** |
| Ferndale | 4,514 | 49.4 | 55.6 | **+6.5** |
| Willagee | 5,429 | 49.1 | 55.5 | **+6.5** |
| Wandi | 4,303 | 49.6 | 59.6 | **+6.4** |
| Lynwood | 3,541 | 50.3 | 56.7 | **+6.3** |

The 2022 and 2026 columns take the residents within 60 minutes in both years. The change also takes those within 60 minutes in only one of them, counting the other year as 60. Where that applies (`at_least` in [`data/suburbs.csv`](data/suburbs.csv)) it is the least the trip changed by, and it can differ from the two columns, as Morley's 6.5 minutes does from 51.0 to 44.9.

"Over 60": most of the suburb is more than an hour away that year. Every suburb with at least 200 residents is in [`data/suburbs.csv`](data/suburbs.csv).

![The suburbs most changed](visuals/suburbs_change.png)

## Slower trains on the existing lines

Median timetabled running time of the trains arriving 7 to 9 am:

| Trip | 2022 (min) | 2026 (min) | Change |
|---|---:|---:|---:|
| Joondalup to Perth Underground (Joondalup / Yanchep line) | 26 | 29 | +3 |
| Armadale to Perth (Armadale line) | 37 | 41 | +4 |
| Cannington to Perth (Armadale line) | 15 | 19 | +4 |
| Midland to Perth (Midland line) | 26 | 27 | +1 |
| Mandurah to Elizabeth Quay (Mandurah line) | 52 | 52 | +0 |

## Checking the result

The same comparison was run several ways, and an independent connection scan written separately agreed with the engine suburb by suburb.

| Residents within 45 minutes | 2022 | 2026 | Change |
|---|---:|---:|---:|
| Arriving 8 to 9 am (the showcase) | 658,698 | 559,743 | -98,955 |
| Arriving 7 to 9 am | 696,301 | 584,000 | -112,301 |
| Leaving Perth Station 7 to 9 am | 752,370 | 748,603 | -3,767 |
| Trains only, arriving 8 to 9 am | 231,392 | 231,894 | 502 |
| Buses only, arriving 8 to 9 am | 328,934 | 298,854 | -30,080 |

On trains alone the two years are level: the new lines' gains and the slower running times cancel out. On buses alone 2026 has 30,080 fewer residents within 45 minutes. Residents of Greater Perth: 2,116,396 (2021 Census).

![Residents within 45 minutes, run several ways](visuals/checks_within_45.png)

Within reach of Perth Station, both years:

| Within | Residents, 2022 | Residents, 2026 | km², 2022 | km², 2026 |
|---|---:|---:|---:|---:|
| 15 min | 17,832 | 17,490 | 5.7 | 5.6 |
| 30 min | 175,065 | 163,614 | 71.4 | 65.3 |
| 45 min | 658,698 | 559,743 | 320.4 | 272.2 |
| 60 min | 1,332,808 | 1,136,527 | 700.8 | 599.0 |

## How it was worked out

- **The trip:** by public transport and on foot **to** Perth Station, arriving between 08:00 and 09:00. Each arrival minute from 08:01 to 09:00 is worked out, and a place gets its median trip in whole minutes.
- **The two mornings:** Wednesday 21 September 2022 and Wednesday 2 December 2026, the trips between 06:00 and 10:15 kept. Stops where a trip only sets down or only picks up are kept to.
- **Walking:** at an adult's 5.1 km/h along OpenStreetMap's walkable ways, at most 1,200 m to the first stop and from the last; up to 3 changes.
- **The result per cell:** the median trip for each 150 m cell in each year, then the change, cell for cell, sorted into classes: 2 to 5, 5 to 10, 10 to 20 and 20 or more minutes slower or quicker, about the same (within 1 minute), and no longer or now within 60 minutes.
- **Residents:** ABS 2021 Census counts by mesh block, spread evenly over the cells inside each mesh block and summed by class and by suburb.

## Read it carefully

- **Timetables, not real trips.** Both mornings are the trips as scheduled. Late running, crowding, parking at stations and how people changed their travel are not in a timetable, so none of it is here.
- **One trip.** To Perth Station, arriving 8 to 9 am on a Wednesday. Trips to other centres, such as the airport, Joondalup or Murdoch, and evenings and weekends would differ. The new lines were also built for those trips.
- **Four years of change.** The 2026 timetable differs from 2022's in many ways at once; this compares the whole network, not the new lines alone.
- **The median.** A change under 2 minutes counts as about the same.
- **Walking limits.** At most 1,200 m to the first stop and from the last; driving to a station and parking is not modelled.
- **Residents, not passengers.** The counts are people who live where the trip changed (2021 Census), whether or not they travel to the city by public transport.

## What is in the repository

- `data/`: `checks.csv`, `classes.csv`, `numbers.json`, `suburbs.csv`, `train_times.csv`, `within.csv`, the change by class as `change.geojson` and `change.topojson`, both years' bands as `bands.geojson`, and `suburbs.geojson`; described in [data/README.md](data/README.md).
- `python/perth_metronet_reach.ipynb`: the tables, a check of the class areas against the shapes, the map and the two charts, with their outputs (`pip install -r python/requirements.txt`).
- `powerbi/`: a Power BI project (`PerthMetronetReach.pbip`, PBIR and TMDL). Open `powerbi/OPEN-ME.md` first.
- `scripts/`: the download script for the two timetables, and the script that made the data (below).
- `visuals/`: the three figures, drawn by the notebook.

## Reproducing it

The timetables are not in this repository. The script downloads both:

```bash
bash scripts/download_feeds.sh work      # into work/raw/gtfs/
```

The current feed changes over time, so a later download gives a later timetable than the one compared here (built 26 November 2026).

[`scripts/run.mjs`](scripts/run.mjs) is the script that made `data/`, kept so the method can be read line by line. It does not run from this repository: it needs Plotlay's engine, which is not published as code and is not here. The method above is enough to repeat the comparison with an open-source router (for example r5py or OpenTripPlanner) on the same two timetables, though each router's walking and transfer rules move the edges of the classes somewhat.

## Sources and licences

- Timetables: Public Transport Authority of Western Australia, GTFS of 15 September 2022 ([the Internet Archive's copy](https://web.archive.org/web/20220915052907/https://www.transperth.wa.gov.au/TimetablePDFs/GoogleTransit/Production/google_transit.zip)) and of 26 November 2026. The timetable data is available free of charge from the Transperth website, under the Public Transport Authority's data licence. The feeds themselves are not copied here.
- Residents and suburbs: Australian Bureau of Statistics, 2021 Census mesh block counts and ASGS Edition 3 suburbs and localities, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Walking network: © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The travel times are derived from it, so `data/` is under the ODbL ([LICENSE-DATA](LICENSE-DATA)), apart from `data/suburbs.geojson` (the ABS's outlines, CC BY 4.0). Share what you build from it under the same licence.
- Code (notebook, scripts, Power BI project): [MIT](LICENSE). Visuals: CC BY 4.0. Each source, link and change is in [NOTICE](NOTICE).

This is independent work using open data, not endorsed by the Public Transport Authority of Western Australia, METRONET or the ABS.
