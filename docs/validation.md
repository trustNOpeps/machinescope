# MachineScope | Evidence and pilot decision

22 December 2026 · Independent calculations and desk research

**GO for a free demonstration. REVISE before charging.** The strongest initial use case is a lab assistant or maintenance analyst reviewing a short, uniformly sampled sensor capture locally, checking its timing and exporting a traceable result. Continuous monitoring, equipment shutdown decisions and automated fault classification fall outside this use case.

## Numerical checks

The following checks ran locally in Node against the calculation module. They test the arithmetic, including one experimental record. They cannot establish sensor accuracy or diagnostic validity.

| Input | Independent expectation | Observed |
| --- | --- | --- |
| [NIST Lew](https://www.itl.nist.gov/div898/strd/univ/data/Lew.dat), 200 measured beam deflections, passed as single-channel CSV to parseCSV and analyze | Mean −177.435, AC RMS 276.6379687877279 | −177.435 and 276.637968787728, within 1e−10 absolute |
| [NIST NumAcc1](https://www.itl.nist.gov/div898/strd/univ/data/NumAcc1.dat), three constructed values passed directly to metrics | Mean 10000002, AC RMS √(2/3) | Exact mean and 0.816496580927726, within 1e−12 absolute |
| 256 samples of 3 + 2 sin(2πi/8), periodic Hann, mean removed | 32 Hz at 256 samples/s, amplitude 2 | 32 Hz and 2 within 1e−12 |
| Same samples, declared rate 258.56 samples/s | +1% error in frequency, unchanged amplitude | 32.32 Hz and 2 within 1e−12 |
| 1, 2, 3, 4, 5, 6, 100 | Median 4, median absolute deviation 2, last score ≈32.376 | Only the seventh value flagged at threshold 3.5 |

To reproduce the NIST check, read the values below the data header in each linked file. NIST reports sample standard deviation s. Convert it to AC RMS with s × √((n−1)/n). Lew uses s = 277.332168044316 and NumAcc1 uses s = 1. Use record order for Lew because the file does not provide a sampling interval. NumAcc1 is too short for the five-value analysis workflow. The tolerances above cover floating-point rounding in these cases only.

### Interpretation

- Verify sensor axis, calibration, unit, load and sampling clock before comparing runs. A scale factor multiplies peak and RMS by its absolute value. A constant sensor offset changes total RMS but cancels in AC RMS. Unit labels perform no conversion.
- Check acquisition filtering. Frequencies above half the sampling rate may alias into the displayed band. An accepted timestamp sequence does not prove correct acquisition. The 1% interval tolerance is a product choice.
- Divide the rate by the padded FFT length for grid spacing and by the measured sample count for the original spacing. Padding adds display points. Two nearby tones may still overlap. A Hann window trades lower side lobes for a wider main lobe. Off-bin peaks may underestimate amplitude. See [SciPy spectral analysis](https://docs.scipy.org/doc/scipy/tutorial/signal.html#spectral-analysis).
- [NIST outlier guidance](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) treats a modified score above 3.5 in magnitude as a candidate for investigation. Periodic motion, load changes and quantization complicate interpretation. At zero median absolute deviation the formula is undefined. Review departures from a flat baseline separately.
- The [Case Western Reserve University archive](https://engineering.case.edu/bearingdatacenter/download-data-file) offers bearing records with different sampling rates in MATLAB files. A future trial needs rights review, channel selection, conversion to CSV and documented acquisition metadata. No bearing classification accuracy is claimed.

## Alternatives and product choices

| Published evidence | Implication for this product |
| --- | --- |
| [MATLAB Signal Analyzer](https://www.mathworks.com/help/signal/ref/signalanalyzer-app.html) provides linked signal views and measurements. Its [timing controls](https://www.mathworks.com/help/signal/ug/edit-time-information-in-the-signal-analyzer-app.html) support working in samples before entering a clock. | Make timing explicit before showing Hz. Existing MATLAB users have little reason to replace established scripts. |
| [enDAQ Python](https://docs.endaq.com/projects/endaq/en/latest/endaq/calc.html) provides vibration calculations using the Python scientific stack under an [MIT license](https://github.com/MideTechnology/endaq-python/blob/main/LICENSE). [VibrationData Toolbox](https://endaq.com/pages/vibration-shock-analysis-software-vibrationdata-toolbox) offers a free desktop download with CSV import and exports. | Keep core calculations and exports free. A short browser workflow is useful for occasional reviews. Scripts remain preferable for batch processing. |
| [enDAQ Cloud](https://endaq.com/collections/endaq-cloud-remote-vibration-monitoring) lists a free tier and Starter at USD 100/month with linked sensors, cloud storage and alerts. | The price covers a different service. It gives no basis for a MachineScope subscription. Local processing avoids a data transfer but leaves backup management to users. |

One [community question](https://stackoverflow.com/questions/23934935/matlab-gives-incorrect-frequency-when-sampling-rate-is-too-high) illustrates confusion about peak location. It cannot estimate demand. Competitor descriptions come from publishers. No comparative accessibility, animation, security or speed rankings were measured.

## Pilot economics

**Hypothesis only.** Offer one reusable CSV mapping and report template with one revision for one lab. Assume Rp100,000/hour, four delivery hours plus one support hour, and Rp1,000,000 of initial preparation. The planning conversion of Rp16,000/USD is illustrative. No exchange rate, sale or customer commitment is implied.

| Fee | Contribution after labor | Pilots to recover preparation |
| --- | ---: | ---: |
| Rp500,000 (USD 31.25) | Rp0 | Never |
| Rp750,000 (USD 46.88) | Rp250,000 | 4 |
| Rp1,000,000 (USD 62.50) | Rp500,000 | 2 |

At Rp750,000 the contribution margin is 33.3%. Six pilots leave Rp500,000 after preparation and before tax, acquisition, payment and hosting expenses. Zero sales lose Rp1,000,000 of preparation time. Three extra hours per pilot turn contribution negative by Rp50,000. Cap revisions and measure support time. Browser computation requires no metered inference API. Actual operating expenses remain unmeasured.

## Validation protocol

1. With permission, recruit five potential users through a lab or maintenance group. Include a first-time analyst, an experienced reviewer and users of mobile and keyboard navigation. Ask about their last actual report, time spent and software constraints.
2. Have each person import a nonconfidential CSV, choose units and timing, explain a peak, recover from a missing value, export and restore. Record elapsed time, wrong units, misleading conclusions and assistance. Compare against their usual workflow.
3. Proceed only if at least four finish unaided within five minutes, none mistakes flags for safety clearance and two independent buyers request a scoped paid pilot at Rp750,000 or more. Retest if anyone misreads the result. Stop investment in paid features if no buyer commits after ten qualified conversations. Track repeat use after 30 days with consent.
4. For support, collect browser version, expected output, steps and a synthetic reproducer. Keep raw plant data and private backups out of public issues. Verify ownership, redistribution rights, confidentiality terms and suitable hosting before any sale. [GitHub Pages restrictions](https://docs.github.com/en/enterprise-cloud%40latest/pages/getting-started-with-github-pages/github-pages-limits) exclude commercial SaaS and transaction-oriented hosting.

No interviews, sales, payment activation, promotional outreach or physical machine trials were performed in this review.
