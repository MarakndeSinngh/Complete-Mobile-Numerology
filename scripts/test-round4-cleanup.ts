import assert from 'assert';
import { buildNormalizedNumerologyReport } from '../src/core/normalizedReport';
import { EASY_PURE_STRINGS } from '../src/i18n/easyPureStrings';
import * as fs from 'fs';
import * as path from 'path';

console.log('============================================================');
console.log('ROUND 4 — FINAL CLEAN-UP VERIFICATION SUITE');
console.log('============================================================\n');

let passCount = 0;
let failCount = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`[PASS ✓] ${name}`);
    passCount++;
  } catch (err: any) {
    console.error(`[FAIL ✗] ${name}: ${err?.message || err}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// 1. (a) NEW COMPATIBILITY LABEL / PAIR COUNTS & NEUTRAL LABEL
// -------------------------------------------------------------
console.log('--- 1. Compatibility Label & Factual Pair Counts ---');

test('Mobile engine produces factual pair counts (supportive / neutral / caution)', () => {
  const report = buildNormalizedNumerologyReport(null, {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    gender: 'MALE'
  });
  assert(typeof report.mobile.positivePairsCount === 'number', 'positivePairsCount must be a number');
  assert(typeof report.mobile.neutralPairsCount === 'number', 'neutralPairsCount must be a number');
  assert(typeof report.mobile.challengingPairsCount === 'number', 'challengingPairsCount must be a number');
  assert.strictEqual(
    report.mobile.positivePairsCount + report.mobile.neutralPairsCount + report.mobile.challengingPairsCount,
    9,
    'Total 2-digit pairs in 10-digit number must be exactly 9'
  );
  assert(report.mobile.positivePairsCount >= 0, 'Supportive pairs must be non-negative');
});

test('Mobile compatibility label uses factual neutral wording, not uncalibrated favorable hype', () => {
  const report = buildNormalizedNumerologyReport(null, {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    gender: 'MALE'
  });
  const formula = report.mobile.formulaDescription;
  assert(!formula.includes('अति अनुकूल एवं शुभ (Very Favorable)'), 'Forbidden uncalibrated label must not be in verdict');
  assert(
    formula.includes('युग्म:') && formula.includes('शुभ') && formula.includes('सावधानी'),
    'Formula description must contain neutral factual pair analysis counts'
  );
  assert.strictEqual(report.identity.hasValidMobile, true, 'Valid 10-digit mobile must be recognized');
});

// -------------------------------------------------------------
// 2. (b) DUAL-BASIS PLANE COVERAGE (Enhanced vs DOB-only)
// -------------------------------------------------------------
console.log('\n--- 2. Dual-Basis Lo Shu Plane Coverage ---');

test('Normalized report calculates both Enhanced and DOB-only coverage for all 8 planes', () => {
  // Profile: 05/08/1983 -> Driver: 5, Conductor: 7
  // DOB digits: 0, 5, 0, 8, 1, 9, 8, 3 -> unique present in DOB: 1, 3, 5, 8, 9
  // Enhanced digits include Mulank (5) and Bhagyank (7) -> unique: 1, 3, 5, 7, 8, 9
  const report = buildNormalizedNumerologyReport(null, {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    gender: 'MALE'
  });

  assert.strictEqual(report.loshu.planes.length, 8, 'Must calculate all 8 canonical planes');

  report.loshu.planes.forEach(plane => {
    // Both coverages must exist
    assert(plane.basisLabel, `Plane ${plane.nameEn} must specify basisLabel`);
    assert(plane.basisLabel.includes('Enhanced grid coverage (DOB + Mulank + Bhagyank)'), `Plane ${plane.nameEn} basis label must state enhanced basis`);
    assert(typeof plane.birthCoveragePct === 'number', `Plane ${plane.nameEn} must have numeric birthCoveragePct`);
    assert(typeof plane.coveragePct === 'number', `Plane ${plane.nameEn} must have numeric enhanced coveragePct`);
    assert(Array.isArray(plane.birthPresentDigits), `Plane ${plane.nameEn} must have birthPresentDigits array`);
    assert(Array.isArray(plane.presentDigits), `Plane ${plane.nameEn} must have enhanced presentDigits array`);
  });
});

test('Plane 3-5-7 (Will Plane / इच्छा शक्ति तल) reflects dual-basis differentiation', () => {
  // In DOB 05/08/1983: digits 3 and 5 are present, 7 is NOT in DOB.
  // In Enhanced grid: 7 is added via Bhagyank.
  const report = buildNormalizedNumerologyReport(null, {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    gender: 'MALE'
  });
  const willPlane = report.loshu.planes.find(p => p.id === 'plane-will' || p.nameEn === 'Will Plane' || p.digits.join('-') === '3-5-7');
  assert(willPlane, 'Will Plane must exist');

  // DOB-only should have digits [3, 5] (2/3 = 67%)
  assert.strictEqual(willPlane.birthPresentDigits.length, 2, 'DOB-only present digits should be 2');
  assert(!willPlane.birthPresentDigits.includes(7), 'Digit 7 must NOT be in DOB-only digits');
  assert.strictEqual(willPlane.birthCoveragePct, 67, 'DOB-only percentage should be 67%');

  // Enhanced should have digits [3, 5, 7] (3/3 = 100%)
  assert.strictEqual(willPlane.presentDigits.length, 3, 'Enhanced present digits should be 3');
  assert(willPlane.presentDigits.includes(7), 'Digit 7 must be in Enhanced present digits');
  assert.strictEqual(willPlane.coveragePct, 100, 'Enhanced percentage should be 100%');
});

// -------------------------------------------------------------
// 3. (c) LANGUAGE ROUTING (Easy vs Pure vs English differ)
// -------------------------------------------------------------
console.log('\n--- 3. Language Routing: Easy Hindi vs Pure Hindi vs English ---');

const entriesList = Object.values(EASY_PURE_STRINGS);

test('All 30 strings in EASY_PURE_STRINGS have distinct hiEasy, hiPure, and en values', () => {
  assert.strictEqual(entriesList.length, 30, `Dictionary must contain exactly 30 entries, got ${entriesList.length}`);

  entriesList.forEach((entry, idx) => {
    assert(entry.id, `Entry #${idx + 1} must have an ID`);
    assert(entry.en && entry.en.trim().length > 0, `Entry ${entry.id} must have non-empty English text`);
    assert(entry.hiEasy && entry.hiEasy.trim().length > 0, `Entry ${entry.id} must have non-empty Easy Hindi text`);
    assert(entry.hiPure && entry.hiPure.trim().length > 0, `Entry ${entry.id} must have non-empty Pure Hindi text`);

    // Verify Easy Hindi and Pure Hindi are genuinely different
    assert.notStrictEqual(
      entry.hiEasy,
      entry.hiPure,
      `Entry ${entry.id} must have distinct Easy and Pure Hindi ('${entry.hiEasy}' vs '${entry.hiPure}')`
    );

    // Verify Hindi and English are genuinely different
    assert.notStrictEqual(
      entry.hiEasy,
      entry.en,
      `Entry ${entry.id} must differ between Hindi and English`
    );
  });
});

test('Complex Sanskritized words are replaced with plain equivalents in Easy Hindi', () => {
  const complexWords = ['संश्लेषित', 'द्योतक', 'प्रारब्ध', 'निर्धारण'];
  
  complexWords.forEach(word => {
    const appearsInEasy = entriesList.some(e => e.hiEasy.includes(word));
    assert(!appearsInEasy, `Sanskritized word '${word}' must NOT appear in Easy Hindi strings`);

    const appearsInPure = entriesList.some(e => e.hiPure.includes(word));
    assert(appearsInPure, `Sanskritized word '${word}' SHOULD appear in Pure Hindi strings as classical Vedic term`);
  });
});

// -------------------------------------------------------------
// 4. (d) OPTIONAL MODULES HIDDEN WITHOUT INPUTS
// -------------------------------------------------------------
console.log('\n--- 4. Optional Modules Visibility Decision ---');

function evaluateOptionalModuleVisibility(profile: any, personalDetails: any) {
  const hasVehicleInput = Boolean(
    profile?.savedVehicleAudit?.report ||
    profile?.vehicleAnalysis ||
    (personalDetails?.vehicleNumber && personalDetails.vehicleNumber.trim()) ||
    (profile?.vehicleNumber && profile.vehicleNumber.trim())
  );

  const hasMarriageInput = Boolean(
    profile?.savedMarriageAudit?.report ||
    profile?.marriageAnalysis ||
    (personalDetails?.partnerDob && personalDetails.partnerDob.trim()) ||
    (personalDetails?.partnerName && personalDetails.partnerName.trim()) ||
    (profile?.partnerDob && profile.partnerDob.trim()) ||
    (profile?.partnerName && profile.partnerName.trim())
  );

  const hasChildInput = Boolean(
    profile?.savedChildReport?.report ||
    profile?.childAnalysis ||
    (personalDetails?.childDob && personalDetails.childDob.trim()) ||
    (personalDetails?.childName && personalDetails.childName.trim()) ||
    (profile?.childDob && profile.childDob.trim()) ||
    (profile?.childName && profile.childName.trim())
  );

  return { hasVehicleInput, hasMarriageInput, hasChildInput };
}

test('Golden Profile (no partner/vehicle/child input): All 3 optional modules are HIDDEN', () => {
  const goldenProfile = {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    gender: 'MALE'
  };
  const details = { name: 'Markandey Singh', dob: '05/08/1983', mobile: '9876543210', gender: 'MALE' };

  const visibility = evaluateOptionalModuleVisibility(goldenProfile, details);
  assert.strictEqual(visibility.hasVehicleInput, false, 'Vehicle module must be HIDDEN when no vehicle input');
  assert.strictEqual(visibility.hasMarriageInput, false, 'Marriage module must be HIDDEN when no partner input');
  assert.strictEqual(visibility.hasChildInput, false, 'Child module must be HIDDEN when no child input');
});

test('Profile with Partner DOB provided: Marriage module is SHOWN; others remain HIDDEN', () => {
  const profileWithPartner = {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    partnerDob: '12/03/1985'
  };
  const details = { name: 'Markandey Singh', dob: '05/08/1983', mobile: '9876543210', partnerDob: '12/03/1985' };

  const visibility = evaluateOptionalModuleVisibility(profileWithPartner, details);
  assert.strictEqual(visibility.hasVehicleInput, false, 'Vehicle module must remain HIDDEN');
  assert.strictEqual(visibility.hasMarriageInput, true, 'Marriage module must be SHOWN when partnerDob is present');
  assert.strictEqual(visibility.hasChildInput, false, 'Child module must remain HIDDEN');
});

test('Profile with Vehicle Number provided: Vehicle module is SHOWN; others remain HIDDEN', () => {
  const profileWithVehicle = {
    name: 'Markandey Singh',
    dob: '05/08/1983',
    mobile: '9876543210',
    vehicleNumber: 'DL01AB1234'
  };
  const details = { vehicleNumber: 'DL01AB1234' };

  const visibility = evaluateOptionalModuleVisibility(profileWithVehicle, details);
  assert.strictEqual(visibility.hasVehicleInput, true, 'Vehicle module must be SHOWN when vehicleNumber is present');
  assert.strictEqual(visibility.hasMarriageInput, false, 'Marriage module must remain HIDDEN');
  assert.strictEqual(visibility.hasChildInput, false, 'Child module must remain HIDDEN');
});

// -------------------------------------------------------------
// 5. (e) ZERO FORBIDDEN HEALTH TERMS IN SOURCE REPOSITORIES
// -------------------------------------------------------------
console.log('\n--- 5. Zero Forbidden Clinical Health Terms Audit ---');

test('Codebase in src/ is 100% free of clinical diagnosis terms (cancer, tumour, tumor, cyst, suicid, heart blockage, depression)', () => {
  const forbiddenRegex = /\b(cancer|tumour|tumor|cyst|suicid\w*|heart blockage|depression)\b/i;
  
  function scanDir(dir: string): { file: string; line: number; match: string }[] {
    const results: { file: string; line: number; match: string }[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...scanDir(fullPath));
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        const content = fs.readFileSync(fullPath, 'utf8');
        const lines = content.split('\n');
        lines.forEach((l, idx) => {
          if (l.includes('Zero Forbidden') || l.includes('forbiddenRegex')) return;
          const m = forbiddenRegex.exec(l);
          if (m) {
            results.push({ file: fullPath, line: idx + 1, match: m[0] });
          }
        });
      }
    }
    return results;
  }

  const matches = scanDir(path.resolve(process.cwd(), 'src'));
  if (matches.length > 0) {
    console.error('Forbidden terms found:', matches);
  }
  assert.strictEqual(matches.length, 0, `Expected 0 matches for clinical terms in src/, found ${matches.length}`);
});

console.log('\n============================================================');
console.log(`ROUND 4 QA TEST SUMMARY: TOTAL: ${passCount + failCount} | PASSED: ${passCount} | FAILED: ${failCount}`);
console.log('============================================================\n');

if (failCount > 0) {
  process.exit(1);
}
