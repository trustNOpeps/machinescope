# MachineScope 2.1 | Release review

## Changes from 2.0

- Preserve explicit empty CSV records. A physically blank line is still skipped. Use quoted empty values or explicit delimiters for missing samples. The known-rate mode cannot detect absent rows.
- Correct constant-signal FFT results, numerical stability at high offsets, and timing boundary handling. Keep mean removal enabled when DC leakage is a concern.
- Restore validates raw rows directly and applies only known settings. Imported captures no longer inherit a demo rate. Local data remains in memory. Backups contain all samples and reports include filenames and flagged values. Treat both as sensitive. JSON provenance is self-declared.
- Static HTML, CSS and JavaScript. core.js handles numerical functions, app.js renders SVG, binds inputs and exports. No server, database, accounts or third-party runtime. CSP limits scripts and styles to local files, blocks network connections and disables form submission. No independent security certification.
- Mobile navigation replaces hidden links. Scrollable plots and tables have keyboard focus, reduced motion remains supported. Native chart and report downloads remain available.

## Local checks

41 Node tests passed, up from 30. Edge 159 headless verified 21 viewport sizes from 320×568 to 2560×1440. See [run output](edge.log). No page overflow or page exceptions reported. Timing values are local observations, not field metrics. Desktop simulation does not establish physical device compatibility, WCAG conformance, assistive technology behavior or sustained performance on low-memory phones.

## Deployment

Run node --test test.cjs, serve dist on port 8000, run browser_test.py with Playwright and verify the Actions checks. Copy all four files from dist unchanged to apps/machinescope in trustNOpeps/trustNOpeps on main and gh-pages. Compare live bytes and check demo FFT, orders and JSON. Revert the corresponding release commits on those branches and the source branch together if regression occurs. Keep newer unrelated changes. No data migration required.
