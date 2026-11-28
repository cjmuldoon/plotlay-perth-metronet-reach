#!/bin/bash
# Downloads the two timetables (GTFS) that are compared, into raw/gtfs/ under the folder given (default: the current
# folder), where run.mjs reads them. They are not in this repository.
#   bash scripts/download_feeds.sh [folder]
#
# perth-2022-09.zip: the Public Transport Authority of Western Australia's GTFS as archived by the Internet Archive on
#   15 September 2022, read for Wednesday 21 September 2022.
# perth-2026-11.zip: the current GTFS. It changes over time: the one compared here was built on 26 November 2026 and
#   read for Wednesday 2 December 2026, so a download made later gives a later timetable.
# The timetable data is available free of charge from the Transperth website, under the Public Transport Authority's
# data licence.
set -euo pipefail
mkdir -p "${1:-.}/raw/gtfs"; cd "${1:-.}/raw/gtfs"
get() { echo "$1"; curl -sSL --retry 3 -o "$1.part" "$2" && mv "$1.part" "$1"; ls -l "$1"; }
get perth-2022-09.zip 'https://web.archive.org/web/20220915052907id_/https://www.transperth.wa.gov.au/TimetablePDFs/GoogleTransit/Production/google_transit.zip'
get perth-2026-11.zip 'https://www.transperth.wa.gov.au/TimetablePDFs/GoogleTransit/Production/google_transit.zip'
