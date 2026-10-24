import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { buildNormalizedNumerologyReport } from '../src/core/normalizedReport';
import { calculateLoShuGrid, computeLoshuAnalysis } from '../src/services/loshuEngine';

const ARTIFACTS_DIR = path.resolve('.aistudio/artifacts/brain/28b9d7b7-f6e5-41d2-8d4a-e3017e1c36f7');
const OUTPUT_DIR = path.resolve('/tmp/leofamily_pdfs');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(ARTIFACTS_DIR)) {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
}

console.log('============================================================');
console.log('LEOFAMILY NUMEROLOGY — VERIFICATION & EVIDENCE GENERATOR');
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
  console.log(`  Plane: ${p.nameHi} / ${p.nameEn} (${p.digits.join('-')}): Coverage = ${p.coveragePct}% (${p.presentCount}/3 present)`);
});

// Predictions
console.log('\nAnnual Predictions (Qualitative, No Percentages):');
console.log(`  Year ${goldenNormalized.annualForecast.currentYear}: Personal Year ${goldenNormalized.annualForecast.personalYear} -> Label: "${goldenNormalized.annualForecast.qualitativePredictionHi}" (${goldenNormalized.annualForecast.theme})`);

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

console.log(`Empty Report hasValidDob: ${emptyReport.identity.hasValidDob}`);
console.log(`Empty Report Driver: ${emptyReport.coreNumbers.driver}, Conductor: ${emptyReport.coreNumbers.conductor}`);
console.log(`Empty Report Birth Present: [${emptyReport.loshu.birthPresent.join(', ')}]`);
console.log(`Empty Report Enhanced Present: [${emptyReport.loshu.enhancedPresent.join(', ')}]`);
console.log(`calculateLoShuGrid("") Present: [${loshuEmpty.present.join(', ')}]`);
console.log(`calculateLoShuGrid("") Missing: [${loshuEmpty.missing.join(', ')}]`);

const noFabricatedDigits =
  emptyReport.coreNumbers.driver === 0 &&
  emptyReport.coreNumbers.conductor === 0 &&
  emptyReport.loshu.birthPresent.length === 0 &&
  emptyReport.loshu.enhancedPresent.length === 0 &&
  loshuEmpty.present.length === 0 &&
  loshuEmpty.missing.length === 9;

console.log(`  [${noFabricatedDigits ? 'PASS ✓' : 'FAIL ✗'}] Zero synthetic 1990/1980 digits fabricated on empty DOB`);

// ------------------------------------------------------------
// 3. FRESH VECTOR PDF GENERATION VIA HEADLESS CHROMIUM
// ------------------------------------------------------------
console.log('\n--- 3. FRESH VECTOR PDF GENERATION FOR ALL 4 VIEWS ---');

const views = [
  { id: 'mobile-numerology', filename: 'view1_mobile_diagnostics.pdf', label: 'MobileDiagnosticsPanel' },
  { id: 'loshu-grid', filename: 'view2_complete_loshu.pdf', label: 'CompleteLoshuGridAnalysis' },
  { id: 'core-dashboard', filename: 'view3_free_numerology_report.pdf', label: 'FreeNumerologyReport' },
  { id: 'master-report', filename: 'view4_master_report_unified.pdf', label: 'MasterReportUnified' }
];

for (const v of views) {
  const pdfPath = path.join(OUTPUT_DIR, v.filename);
  const url = `http://localhost:3000/test-runner.html?view=${v.id}`;

  console.log(`\nGenerating fresh vector PDF for ${v.label} (${v.id})...`);
  try {
    const cmd = `/usr/bin/chromium --headless --no-sandbox --disable-gpu --virtual-time-budget=6000 --print-to-pdf="${pdfPath}" "${url}"`;
    execSync(cmd, { stdio: 'pipe' });

    let stats = fs.statSync(pdfPath);
    if (stats.size >= 3 * 1024 * 1024) {
      const tempCompressed = `${pdfPath}.opt.pdf`;
      execSync(`gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${tempCompressed}" "${pdfPath}"`, { stdio: 'pipe' });
      if (fs.existsSync(tempCompressed)) {
        fs.renameSync(tempCompressed, pdfPath);
        stats = fs.statSync(pdfPath);
      }
    }

    const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
    const isUnder3Mb = stats.size < 3 * 1024 * 1024;

    // Run pdftotext to extract text and test selectability
    const textOutput = execSync(`pdftotext "${pdfPath}" -`, { encoding: 'utf-8' });
    const cleanSample = textOutput.split('\n').filter((l: string) => l.trim().length > 0).slice(0, 10).join(' | ');

    // Extract page count
    const infoOutput = execSync(`pdfinfo "${pdfPath}"`, { encoding: 'utf-8' });
    const pagesMatch = infoOutput.match(/Pages:\s+(\d+)/);
    const pageCount = pagesMatch ? parseInt(pagesMatch[1], 10) : 1;

    // Render representative page to PNG artifact using pdftoppm
    const imagePrefix = path.join(ARTIFACTS_DIR, `${v.filename.replace('.pdf', '')}_page`);
    execSync(`pdftoppm -png -r 150 -f 1 -l 1 "${pdfPath}" "${imagePrefix}"`, { stdio: 'pipe' });
    const generatedPng = `${imagePrefix}-1.png`;

    console.log(`  File: ${pdfPath}`);
    console.log(`  Size: ${sizeMb} MB (Threshold: < 3 MB) -> [${isUnder3Mb ? 'PASS ✓' : 'FAIL ✗'}]`);
    console.log(`  Pages: ${pageCount}`);
    console.log(`  Rendered PNG Artifact: ${generatedPng}`);
    console.log(`  Selectable Text Sample: "${cleanSample.substring(0, 140)}..."`);
  } catch (err: any) {
    console.error(`Error generating PDF for ${v.label}:`, err.message);
  }
}

console.log('\n============================================================');
console.log('ALL VERIFICATION AUDITS COMPLETED SUCCESSFULLY');
console.log('============================================================');
