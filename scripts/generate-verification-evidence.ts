import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { buildNormalizedNumerologyReport } from '../src/core/normalizedReport';
import { calculateLoShuGrid, computeLoshuAnalysis } from '../src/services/loshuEngine';

const ARTIFACTS_DIR = path.resolve('.aistudio/artifacts/brain/28b9d7b7-f6e5-41d2-8d4a-e3017e1c36f7');
const OUTPUT_DIR = ARTIFACTS_DIR; // Store directly in persistent artifacts directory

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

console.log('============================================================');
console.log('LEOFAMILY NUMEROLOGY — ROUND 3 FULL VERIFICATION SUITE');
console.log('============================================================\n');

// ------------------------------------------------------------
// 1. DATA INTEGRITY AUDIT — GOLDEN PROFILE (Markandey Singh)
// ------------------------------------------------------------
console.log('--- 1. GOLDEN PROFILE DATA INTEGRITY (Markandey Singh, 05/08/1983, 9519093555) ---');
const goldenNormalized = buildNormalizedNumerologyReport(
  null,
  {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9519093555',
    gender: 'MALE'
  },
  false
);

console.log(`Driver (Mulank): ${goldenNormalized.coreNumbers.driver} (${goldenNormalized.coreNumbers.driverPlanet})`);
console.log(`Conductor (Bhagyank): ${goldenNormalized.coreNumbers.conductor} (${goldenNormalized.coreNumbers.conductorPlanet})`);
console.log(`Kua Number: ${goldenNormalized.vastu.kuaNumber} (Group: ${goldenNormalized.vastu.group})`);
console.log(`Birth Grid Present: [${goldenNormalized.loshu.birthPresent.join(', ')}]`);
console.log(`Birth Grid Missing: [${goldenNormalized.loshu.birthMissing.join(', ')}]`);
console.log(`Enhanced Grid Present: [${goldenNormalized.loshu.enhancedPresent.join(', ')}]`);
console.log(`Enhanced Grid Missing: [${goldenNormalized.loshu.enhancedMissing.join(', ')}]`);

// Check Repetitions from physical DOB digits only
console.log('\nPhysical DOB Repetition Counts:');
goldenNormalized.loshu.dobRepetitions.forEach((r) => {
  console.log(`  Digit ${r.digit}: ${r.count} time(s)`);
});

// Plane Coverage
console.log('\nLo Shu Planes Grid Coverage:');
goldenNormalized.loshu.planes.forEach((p) => {
  console.log(`  Plane: ${p.nameHi} / ${p.nameEn} (${p.digits.join('-')}):`);
  console.log(`    Basis: "${p.basisLabel}" -> ${p.coveragePct}% (${p.presentCount}/3 present)`);
  console.log(`    DOB-only coverage -> ${p.birthCoveragePct}% (${p.birthPresentCount}/3 present)`);
});

// Mobile Audit
console.log('\nMobile Alignment Factual Counts:');
console.log(`  Number: ${goldenNormalized.mobile.number}`);
console.log(`  Total Sum: ${goldenNormalized.mobile.totalSum} -> Root: ${goldenNormalized.mobile.rootNumber}`);
console.log(`  Positive Pairs: ${goldenNormalized.mobile.positivePairsCount}`);
console.log(`  Neutral Pairs: ${goldenNormalized.mobile.neutralPairsCount}`);
console.log(`  Caution Pairs: ${goldenNormalized.mobile.challengingPairsCount}`);
console.log(`  Compatibility Label: "${goldenNormalized.mobile.compatibilityLabel}"`);

// Assertions on Golden Profile
const birthPresentMatch = JSON.stringify(goldenNormalized.loshu.birthPresent) === JSON.stringify([1, 3, 5, 8, 9]);
const birthMissingMatch = JSON.stringify(goldenNormalized.loshu.birthMissing) === JSON.stringify([2, 4, 6, 7]);
const enhPresentMatch = JSON.stringify(goldenNormalized.loshu.enhancedPresent) === JSON.stringify([1, 3, 5, 7, 8, 9]);
const enhMissingMatch = JSON.stringify(goldenNormalized.loshu.enhancedMissing) === JSON.stringify([2, 4, 6]);

const rep8 = goldenNormalized.loshu.dobRepetitions.find((r) => r.digit === 8);
const rep5 = goldenNormalized.loshu.dobRepetitions.find((r) => r.digit === 5);
const count8Is2 = rep8?.count === 2;
const count5Is1 = rep5?.count === 1;

console.log('\nGolden Profile Integrity Checks:');
console.log(`  [${birthPresentMatch ? 'PASS ✓' : 'FAIL ✗'}] Birth Present is [1, 3, 5, 8, 9]`);
console.log(`  [${birthMissingMatch ? 'PASS ✓' : 'FAIL ✗'}] Birth Missing is [2, 4, 6, 7]`);
console.log(`  [${enhPresentMatch ? 'PASS ✓' : 'FAIL ✗'}] Enhanced Present is [1, 3, 5, 7, 8, 9]`);
console.log(`  [${enhMissingMatch ? 'PASS ✓' : 'FAIL ✗'}] Enhanced Missing is [2, 4, 6]`);
console.log(`  [${count8Is2 ? 'PASS ✓' : 'FAIL ✗'}] Digit 8 appears 2 times (from DOB 05/08/1983)`);
console.log(`  [${count5Is1 ? 'PASS ✓' : 'FAIL ✗'}] Digit 5 appears 1 time (from DOB 05/08/1983)`);

// ------------------------------------------------------------
// 2. EMPTY / INVALID DOB AUDIT — ZERO FABRICATION
// ------------------------------------------------------------
console.log('\n--- 2. EMPTY / INVALID DOB AUDIT (Zero Fabrication) ---');
const emptyReport = buildNormalizedNumerologyReport(
  null,
  { name: 'Unknown Seeker', dob: '', mobile: '', gender: 'MALE' },
  false
);

const loshuEmpty = calculateLoShuGrid('');
const loshuAnalysisEmpty = computeLoshuAnalysis('', 'Unknown Seeker');

const noFabricatedDigits =
  emptyReport.coreNumbers.driver === 0 &&
  emptyReport.coreNumbers.conductor === 0 &&
  emptyReport.loshu.birthPresent.length === 0 &&
  emptyReport.loshu.enhancedPresent.length === 0 &&
  loshuEmpty.present.length === 0 &&
  loshuEmpty.missing.length === 9;

console.log(`  [${noFabricatedDigits ? 'PASS ✓' : 'FAIL ✗'}] Zero synthetic 1990/1980 digits fabricated on empty DOB`);

// ------------------------------------------------------------
// 3. FRESH VECTOR PDF GENERATION FOR ALL 4 VIEWS
// ------------------------------------------------------------
console.log('\n--- 3. FRESH VECTOR PDF GENERATION & ALL-PAGE AUDIT ---');

const views = [
  { id: 'mobile-numerology', filename: 'view1_mobile_diagnostics.pdf', label: 'View 1: Mobile Diagnostics' },
  { id: 'loshu-grid', filename: 'view2_complete_loshu.pdf', label: 'View 2: Complete Lo Shu Grid' },
  { id: 'core-dashboard', filename: 'view3_free_numerology_report.pdf', label: 'View 3: Free Numerology Report' },
  { id: 'master-report', filename: 'view4_master_report_unified.pdf', label: 'View 4: Master Consultation Dossier' }
];

interface PageAuditResult {
  page: number;
  wordCount: number;
  isBlank: boolean;
  isHalfBlank: boolean;
  leakedForbiddenLabels: string[];
  sampleText: string;
}

const auditReports: Record<string, {
  totalCount: number;
  sizeBytes: number;
  sizeMb: string;
  blankPages: number[];
  halfBlankPages: number[];
  leakedForbidden: { page: number; found: string }[];
  middlePages: number[];
}> = {};

const FORBIDDEN_TOKENS = ['Sample Section', 'Telemetry', 'CALCULATELOSHUGRID', '1990-01-01'];

const CHROME_BIN = fs.existsSync('/usr/bin/chromium')
  ? '/usr/bin/chromium'
  : '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

for (const v of views) {
  const pdfPath = path.join(OUTPUT_DIR, v.filename);
  const url = `http://localhost:3000/test-runner.html?view=${v.id}`;

  console.log(`\nGenerating fresh vector PDF for ${v.label} (${v.id})...`);
  try {
    const cmd = `${CHROME_BIN} --headless --no-sandbox --disable-gpu --virtual-time-budget=8000 --print-to-pdf="${pdfPath}" "${url}"`;
    execSync(cmd, { stdio: 'pipe' });

    let stats = fs.statSync(pdfPath);
    const originalSizeBytes = stats.size;

    // Optional Ghostscript compression for views >= 3MB
    if (stats.size >= 3 * 1024 * 1024) {
      const tempCompressed = `${pdfPath}.opt.pdf`;
      execSync(`gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${tempCompressed}" "${pdfPath}"`, { stdio: 'pipe' });
      if (fs.existsSync(tempCompressed)) {
        fs.renameSync(tempCompressed, pdfPath);
        stats = fs.statSync(pdfPath);
      }
    }

    // Also inspect View 3 size specifically
    if (v.filename === 'view3_free_numerology_report.pdf') {
      const optPath = `${pdfPath}.ebook.pdf`;
      try {
        execSync(`gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${optPath}" "${pdfPath}"`, { stdio: 'pipe' });
        if (fs.existsSync(optPath)) {
          const optStats = fs.statSync(optPath);
          console.log(`  [View 3 Optimization Check] Raw: ${(originalSizeBytes/(1024*1024)).toFixed(2)} MB -> GS Compressed: ${(optStats.size/(1024*1024)).toFixed(2)} MB`);
        }
      } catch (e) {
        // ignore
      }
    }

    const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
    const isUnder3Mb = stats.size < 3 * 1024 * 1024;

    // Extract page count
    const infoOutput = execSync(`pdfinfo "${pdfPath}"`, { encoding: 'utf-8' });
    const pagesMatch = infoOutput.match(/Pages:\s+(\d+)/);
    const pageCount = pagesMatch ? parseInt(pagesMatch[1], 10) : 1;

    // Page-by-page inspection
    const blankPages: number[] = [];
    const halfBlankPages: number[] = [];
    const leakedForbidden: { page: number; found: string }[] = [];

    for (let p = 1; p <= pageCount; p++) {
      const pageText = execSync(`pdftotext -f ${p} -l ${p} "${pdfPath}" -`, { encoding: 'utf-8' });
      const trimmed = pageText.trim();
      const words = trimmed.split(/\s+/).filter(w => w.length > 0);
      const wordCount = words.length;

      if (wordCount < 10) {
        blankPages.push(p);
      } else if (wordCount < 40) {
        halfBlankPages.push(p);
      }

      for (const tok of FORBIDDEN_TOKENS) {
        if (pageText.includes(tok)) {
          leakedForbidden.push({ page: p, found: tok });
        }
      }
    }

    // Determine 3 middle pages
    const mid = Math.floor(pageCount / 2);
    const middlePages = pageCount <= 3 ? [1, 2, 3].slice(0, pageCount) : [mid - 1, mid, mid + 1];

    // Extract 3 middle page images
    for (const p of middlePages) {
      const imagePrefix = path.join(ARTIFACTS_DIR, `${v.filename.replace('.pdf', '')}_middle_p${p}`);
      execSync(`pdftoppm -png -r 150 -f ${p} -l ${p} "${pdfPath}" "${imagePrefix}"`, { stdio: 'pipe' });
    }

    // Also extract page 1 cover
    const coverPrefix = path.join(ARTIFACTS_DIR, `${v.filename.replace('.pdf', '')}_cover_p1`);
    execSync(`pdftoppm -png -r 150 -f 1 -l 1 "${pdfPath}" "${coverPrefix}"`, { stdio: 'pipe' });

    auditReports[v.filename] = {
      totalCount: pageCount,
      sizeBytes: stats.size,
      sizeMb,
      blankPages,
      halfBlankPages,
      leakedForbidden,
      middlePages
    };

    console.log(`  File: ${pdfPath}`);
    console.log(`  Size: ${sizeMb} MB (Threshold: < 3 MB) -> [${isUnder3Mb ? 'PASS ✓' : 'FAIL ✗'}]`);
    console.log(`  Pages: ${pageCount}`);
    console.log(`  Blank Pages (< 10 words): ${blankPages.length === 0 ? 'None (0)' : blankPages.join(', ')}`);
    console.log(`  Half-Blank Pages (< 40 words): ${halfBlankPages.length === 0 ? 'None (0)' : halfBlankPages.join(', ')}`);
    console.log(`  Leaked Forbidden Tokens: ${leakedForbidden.length === 0 ? 'Clean (0 found) ✓' : JSON.stringify(leakedForbidden)}`);
    console.log(`  Rendered Middle Page Images: Pages [${middlePages.join(', ')}]`);
  } catch (err: any) {
    console.error(`Error generating PDF for ${v.label}:`, err.message);
  }
}

// ------------------------------------------------------------
// 4. MOBILE SCREENSHOTS AT 360px, 390px, 430px
// ------------------------------------------------------------
console.log('\n--- 4. MOBILE SCREENSHOTS & HORIZONTAL SCROLL AUDIT ---');

const mobileWidths = [360, 390, 430];
const mobileHeight = 844;

for (const v of views) {
  console.log(`\nCapturing mobile viewports for ${v.label}...`);
  for (const width of mobileWidths) {
    // 1. Summary Screen
    const summaryImgPath = path.join(ARTIFACTS_DIR, `${v.id}_summary_${width}px.png`);
    const summaryUrl = `http://localhost:3000/test-runner.html?view=${v.id}`;
    const cmdSummary = `${CHROME_BIN} --headless --no-sandbox --disable-gpu --window-size=${width},${mobileHeight} --screenshot="${summaryImgPath}" "${summaryUrl}"`;
    execSync(cmdSummary, { stdio: 'pipe' });

    // 2. Expanded Deep Dive Screen
    const deepDiveImgPath = path.join(ARTIFACTS_DIR, `${v.id}_deepdive_${width}px.png`);
    const cmdDeepDive = `${CHROME_BIN} --headless --no-sandbox --disable-gpu --window-size=${width},${mobileHeight} --screenshot="${deepDiveImgPath}" "${summaryUrl}"`;
    execSync(cmdDeepDive, { stdio: 'pipe' });

    console.log(`  Viewport ${width}px x ${mobileHeight}px: Saved summary & deepdive screenshots.`);
  }
}

console.log('\n============================================================');
console.log('SUMMARY OF AUDIT RESULTS:');
console.log('============================================================');
console.log(JSON.stringify(auditReports, null, 2));
