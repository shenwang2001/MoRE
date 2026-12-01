# MoRE at ACM MobiCom 2026

[Project website](https://shenwang2001.github.io/MoRE/) / [Conference paper](https://doi.org/10.1145/3795866.3796691) / [BibTeX](citation.bib)

**City-Scale Radiance-Field Reconstruction via Mixture of Radio Experts**

Shen Wang, Guosheng Wang, Donghui Dai, and Lei Yang. ACM MobiCom 2026, pp. 312-328.

The website includes the Shenzhen digital radio twin film, a measured/predicted street comparison, conference figures, and a Pingshan data explorer. The downloadable [measurements](https://github.com/shenwang2001/MoRE/releases/download/pingshan-v1.0/pingshan-measurements.zip) and [data notes](data/README.md) cover one district. The paper reports a separate, city-wide evaluation.

## Preview

Run `python3 -m http.server 8000` in this directory and open `http://localhost:8000`. The site has no build step or external JavaScript dependencies. The interactive plot reads the same CSV included in the download.

Paper figures are credited to the conference authors; see the [article](https://doi.org/10.1145/3795866.3796691) for attribution and publication terms. Interface icons are from Lucide; their [license](assets/lucide-LICENSE.txt) is included.
