# Pingshan 5G measurements

This release contains 6,439 individual receiver measurements from Pingshan district in Shenzhen. It is a subset of the 7,073,565 measurements in the ACM MobiCom 2026 study, [City-Scale Radiance-Field Reconstruction via Mixture of Radio Experts](https://doi.org/10.1145/3795866.3796691).

Each row is one receiver measurement. The CSV covers 22 sites and 33 sectors across three bands: n28 (1,840 rows), n41 (1,377), and n78 (3,222).

## Coordinates and identifiers

East and north are local receiver offsets in metres, rounded to the nearest metre. The release contains 2,904 distinct metre-level positions. Site and sector identifiers are consistent pseudonyms within this release. Each sector belongs to one site.

## Files

- `measurements.csv` contains the records in UTF-8 with a header row.
- `data-dictionary.csv` describes every column and unit.
- `README.md` describes the scope and representation of this release.

The [project page](https://shenwang2001.github.io/MoRE/) visualizes the same CSV. To cite the research, use the [conference paper](https://doi.org/10.1145/3795866.3796691). For questions about use or redistribution of the data, contact the authors through the paper.
