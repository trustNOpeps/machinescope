# MachineScope 2.1 — Machine Condition Analysis Workbench

[Public application](https://trustnopeps.github.io/trustNOpeps/apps/machinescope/) · Independent local-first engineering tool.

## Workflow
Import comma-delimited UTF-8 CSV (5 MiB, 50,000 records, 32 unique headers, dot decimals). Select sensor, enter its unit, select record order / known sampling rate / numeric timestamp column and seconds, milliseconds or microseconds. Inspect statistics, channel comparison, anomaly table, frequency spectrum and window trends. Download JSON report, channel/anomaly/spectrum/trend CSV, signal/spectrum PNG, print/PDF and full project JSON backup. Restore backup to resume; no automatic persistence or upload. Demo is deterministic synthetic data, not machine measurements.

## Methods and limits
- Total RMS = sqrt(mean(x²)); AC RMS removes mean. Peak is absolute input peak, peak-to-peak max minus min; AC crest = AC peak / AC RMS, undefined at zero. Invalid samples excluded from statistics, not replaced with zeros. Per-channel units are labels, not converted; do not compare different physical quantities numerically.
- Modified absolute z-score 0.67448975 × |x − median| / MAD. Strict threshold > 3.5 default. Full baseline or first 25% of records; ≥5 valid reference points. MAD zero yields infinite score for deviations. [NIST potential outlier reference](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm).
- FFT requires ≥8 complete consecutive readings and explicit fs or increasing numeric timestamps. Timestamp intervals may deviate at most 1% from mean; no interpolation. Known fs assumes uniform sampling supplied by user. Radix-2 complex FFT, zero-padding to next power of two; normalization by sum of window coefficients; double positive-frequency amplitudes except DC and Nyquist. Optional periodic Hann / rectangular, optional mean removal. Grid fs/NFFT differs from record spacing fs/N; zero padding does not improve resolution. Dominant is largest non-DC bin, not a fault frequency label. Leakage, aliasing and sensor limitations apply. [SciPy signal processing](https://docs.scipy.org/doc/scipy/tutorial/signal.html).
- Trend: non-overlapping record windows, final partial window retained, missing samples counted, max 2,000 windows. Charts are decimated for display with local extrema; exports use complete calculated data.
- No trained ML, predictive maintenance, ISO vibration severity rating, bearing diagnosis, safety decision, physical validation or calibration claim. CWRU [bearing data download](https://engineering.case.edu/bearingdatacenter/download-data-file) is a reference only; no third-party dataset redistributed or validated.
- Demo fs=256 Hz, 1,024 samples; vibration 2×sin(32 Hz) + 0.5×sin(64 Hz), spikes at zero-based 201/505/801, synthetic temperature and RPM. Sampling and units are set for demo only; imported data requires explicit mapping.

## Run / verify
Serve dist using python3 -m http.server 8000 --directory dist or open index.html. No dependencies or external runtime requests. node --test test.cjs; node --check dist/core.js; node --check dist/app.js. Browser workflow uses Playwright Chromium. Data is memory-only; backup stores source and raw values, review before sharing. Restore validates schema and bounds. Print uses browser print-to-PDF; no certified report format.

Canonical repo dist is mirrored to portfolio gh-pages/apps/machinescope. Preserve existing hosting. Restore prior matching static files to roll back.

## 2.1 release and quick check

Open the demo and enter 1920 rpm in Spectrum. At a steady 32 revolutions/s the 32 and 64 Hz peaks correspond to orders 1 and 2. Up to five local maxima above a relative amplitude floor of 1e-6 of the dominant non-DC amplitude are shown. The first bin must exceed DC. Side lobes and noise can appear. This is a frequency ratio for fixed speed, not tachometer-based order tracking. Report JSON and print include peak results. Old schema 2 backups remain supported. Save a backup before replacing the session. Restore accepts up to 36 MiB to allow JSON encoding overhead.

See [engineering checks and pilot economics](docs/validation.md) and [release review](docs/release.md).

## Bahasa Indonesia / English

Pilih Indonesia atau English di bagian atas halaman. Bahasa awal adalah Indonesia. Pilihan tersimpan di browser bila penyimpanan lokal tersedia. Simpan cadangan JSON sebelum memuat ulang halaman.

Use the header language selector to switch without losing the current capture. Only the language preference is saved locally. Reloading clears the capture. CSV columns, JSON keys, original sensor labels and numerical conventions stay stable across languages. Printed reports and chart labels use the selected language.
