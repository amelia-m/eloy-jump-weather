# How fast the wind is below jump altitude at Eloy, on afternoons fit to jump

Asked by the maintainer on 2026-12-04 ("start measuring"): lspc-weather ends the Winds aloft card's speed bars at 50 kt (a full bar with ">" above it), on three years of Omaha soundings against KPMV (its `docs/winds-aloft-speeds.md`).
That figure says nothing about Eloy, so this measures Eloy's air the same way.
It changes nothing on the page; whether Eloy's bars end at 50 kt, or elsewhere, is hers to decide.

Tucson's balloon (KTUS, about 55 mi SE of the landing areas), set against KP08's reports (Coolidge, the page's reporting station) of the three hours before each launch.
Phoenix (KPSR, about 50 mi NW) was fetched too, but its archive holds 25 to 47 evening soundings a year, too few to count.

## The figures

Fastest wind in the sounding from the ground to the height named, knots, heights above Eloy's 1,508 ft.
"Fit" is lspc-weather's filter, unchanged: every KP08 report in the three hours has a wind; none under 5 SM; no broken or overcast layer or vertical visibility; no precipitation or thunderstorm code.

Evening balloon, 00Z (5 PM MST; Arizona keeps no daylight time), 765 soundings, 2023-12-01 to 2026-01-26:

| Afternoons | Top | n | Median | 90% | 95% | 99% | Highest | Over 40 kt | Over 50 kt |
|---|---|---|---|---|---|---|---|---|---|
| Every sounding | 13,000 ft | 765 | 21 | 40 | 45 | 57 | 77 | 68 | 22 |
| Fit, no wind limit | 13,000 ft | 551 | 20 | 36 | 41 | 55 | 77 | 33 | 12 |
| Fit, wind and gust under 12 kt | 13,000 ft | 195 | 23 | 37 | 41 | 52 | 72 | 13 | 4 |
| Every sounding | 10,000 ft | 765 | 18 | 30 | 35 | 43 | 67 | 16 | 3 |
| Fit, no wind limit | 10,000 ft | 551 | 17 | 28 | 31 | 40 | 46 | 6 | 0 |

Midday balloon, 18Z (11 AM MST), 238 soundings, 2024-03-25 to 2026-01-25 (Tucson flew one from 2024; most of its launches since late 2025 are at 18Z):

| Afternoons | Top | n | Median | 90% | 95% | 99% | Highest | Over 40 kt | Over 50 kt |
|---|---|---|---|---|---|---|---|---|---|
| Every sounding | 13,000 ft | 238 | 20 | 35 | 40 | 49 | 55 | 10 | 2 |
| Fit, no wind limit | 13,000 ft | 199 | 18 | 31 | 37 | 46 | 55 | 5 | 1 |
| Fit, no wind limit | 10,000 ft | 199 | 16 | 26 | 31 | 36 | 50 | 2 | 0 |

April to October, to 13,000 ft, fit with no wind limit: 00Z median 18, 95% 35, highest 56 (338 afternoons); 18Z median 17, 95% 35, highest 40 (136).

So at Eloy, on an afternoon fit to jump, the fastest wind below 13,000 ft was typically about 20 kt and about 40 kt or under on 19 afternoons in 20; over 50 kt on 12 of 551 evenings (all between November and March: April to October's highest was 56) and 1 of 199 middays. Slower than LSPC's (median 33, 95% 57).

## What this is not

- Not Eloy: Tucson is 55 mi away and about 1,000 ft higher, so its lowest levels start near 1,000 ft above Eloy's field.
- Not the forecast the card shows: measured winds, which nothing here compares with Open-Meteo's.
- KP08's reports cover 2023-12-01 to 2026-01-26 (the first year's request was refused once, "Too many requests", after nine sent at once, and fetched alone the same day at her word). 159 of the 00Z soundings had under an hour of reports and are in "every sounding" only.
- Tucson's third year stops at 2026-01-26 in the file IEM sent for 2025-12-01 to 2026-12-01; whether the archive or the request stops there was not checked.

## Taken out as bad data

Nine levels more than 40 kt faster than every level beside them (`drop_spikes` in the script, which prints the count). Seven are plainly not measurements (149 to 171 kt on Tucson's surface level under 7 to 11 kt, and one level at 109,498 ft). Two may be real: 58 kt (2024-08-01 00Z) and 48 kt (2025-07-22 00Z) on the surface level in the monsoon, which thunderstorm outflow can give. With them out, those two evenings' figures are the fastest wind of the levels left; whether either was a fit afternoon was not checked.

## How it was made

Fetched from IEM's archives on 2026-12-04, a year a request, from 2023-12-01:

```
https://mesonet.agron.iastate.edu/cgi-bin/request/raob.py?station=KTUS&sts=<start>T00:00Z&ets=<end>T00:00Z&dl=1
https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=P08&data=sknt&data=gust&data=vsby&data=skyc1&data=skyc2&data=skyc3&data=skyc4&data=wxcodes&sts=<start>T00:00Z&ets=<end>T00:00Z&tz=UTC&format=onlycomma&missing=null&trace=null&report_type=3&report_type=4
```

saved as `raob-<start>.csv` and `obs-<start>.csv` in one folder (about 21 MB, not kept), then:

```
python3 scripts/aloftSpeedsAtStation.py <folder> --elevation-ft 1508 --hours 0 --out data/parity/aloft-speeds-ktus-kp08-00z-2023-12-01-to-2026-01-26.csv.gz
python3 scripts/aloftSpeedsAtStation.py <folder> --elevation-ft 1508 --hours 18 --out data/parity/aloft-speeds-ktus-kp08-18z-2024-03-25-to-2026-01-25.csv.gz
```

The script is lspc-weather's `scripts/aloftSpeedsAtOmaha.py` with the station, field height and launch hours as arguments, and the spike check added. A row per sounding in each file: its time, the fastest wind to 10,000 and 13,000 ft AGL, and the two "fit" answers (blank where KP08 had too few reports).
