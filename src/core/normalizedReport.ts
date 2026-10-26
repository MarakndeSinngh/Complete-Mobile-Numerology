/**
 * normalizedReport.ts
 *
 * Implements the authoritative NormalizedNumerologyReport object.
 * Consumed by all four report views:
 * 1. MobileDiagnosticsPanel
 * 2. CompleteLoshuGridAnalysis
 * 3. FreeNumerologyReport
 * 4. MasterReportUnified
 * And by Addendum Consultation Model (no private recalculations).
 *
 * Data Integrity Rules:
 * - Zero DOB fallback (no 1990-01-01, no currentYear - 30).
 * - Enhanced grid = DOB digits + Driver + Conductor ONLY (Kua is strictly separate in Vastu).
 * - Repetition counts come from DOB digits ONLY (e.g. 05/08/1983: 8 appears twice, 5 appears once).
 * - Plane scores renamed to "grid coverage" (1 of 3 = 33%, 2 of 3 = 67%, 3 of 3 = 100%).
 * - Single registered friend/neutral/enemy table.
 * - Mobile scores have visible formulas and counts without artificial 97–100% floors/caps.
 * - Qualitative predictions (अनुकूल / मिश्रित / सावधानी) without fabricated percentages.
 */

import { CompleteNumerologyProfile } from './types';
import { parseIndianDate } from '../utils/dateUtils';
import { calculateMulank, calculateBhagyank } from './numerologyEngine';
import { calculateKuaNumber, KuaProfile } from './kuaEngine';
import { calculatePersonalYearNumber } from './luckyDatesEngine';
import { PLANET_DEFINITIONS, PlanetDefinition } from './methodology/planetMappings';
import { NUMBER_DEFINITIONS } from './methodology/numberMeanings';
import { getCombination81 } from './methodology/combinationDefinitions';
import { calculateChaldeanSum } from '../services/NameCorrectionAI';

export interface GridPlaneCoverage {
  id: string;
  nameHi: string;
  nameEn: string;
  digits: number[];
  // Enhanced grid coverage (DOB + Mulank + Bhagyank)
  presentDigits: number[];
  missingDigits: number[];
  presentCount: number;
  coveragePct: number; // 0%, 33%, 67%, 100%
  // DOB-only coverage
  birthPresentDigits: number[];
  birthMissingDigits: number[];
  birthPresentCount: number;
  birthCoveragePct: number; // 0%, 33%, 67%, 100%
  basisLabel: string; // "Enhanced grid coverage (DOB + Mulank + Bhagyank)"
  status: 'Complete' | 'Partial' | 'Missing';
}

export interface NormalizedNumerologyReport {
  identity: {
    fullName: string;
    dob: string; // DD/MM/YYYY
    standardDOB: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    mobile: string;
    hasValidDob: boolean;
    hasValidMobile: boolean;
    hasValidName: boolean;
  };
  coreNumbers: {
    driver: number; // Mulank
    conductor: number; // Bhagyank
    driverPlanet: string;
    conductorPlanet: string;
    rulingPlanetDef: PlanetDefinition;
    conductorPlanetDef: PlanetDefinition;
    combination81Title: string;
    combination81Meaning: string;
  };
  loshu: {
    // Birth grid: DOB digits only
    birthGrid: Record<number, number>;
    birthPresent: number[]; // e.g. [1, 3, 5, 8, 9] for 05/08/1983
    birthMissing: number[]; // e.g. [2, 4, 6, 7] for 05/08/1983
    
    // Enhanced grid: DOB digits + Driver + Conductor ONLY (Kua excluded!)
    enhancedGrid: Record<number, number>;
    enhancedPresent: number[]; // e.g. [1, 3, 5, 7, 8, 9] for 05/08/1983
    enhancedMissing: number[]; // e.g. [2, 4, 6] for 05/08/1983

    // Repetitions: DOB digits ONLY (e.g. for 05/08/1983: 8 count: 2, 5 count: 1)
    dobRepetitions: Array<{ digit: number; count: number }>;
    repeatedDigits: number[]; // digits with count >= 2 in physical DOB

    // Planes: Grid coverage
    planes: GridPlaneCoverage[];
  };
  mobile: {
    number: string;
    isValid: boolean;
    totalSum: number;
    rootNumber: number;
    isFriendly: boolean;
    compatibilityLabel: string;
    pairsCount: number;
    positivePairsCount: number;
    neutralPairsCount: number;
    challengingPairsCount: number;
    formulaDescription: string;
    pairsList: Array<{ pair: string; status: 'AUSPICIOUS' | 'NEUTRAL' | 'CHALLENGING'; meaning: string }>;
  };
  name: {
    name: string;
    isValid: boolean;
    chaldeanSum: number;
    chaldeanRoot: number;
    writingProtocol: {
      days: number;
      dailyCount: number;
      penColorHi: string;
      penColorEn: string;
      angle: string;
      storageDirection: string;
    };
  };
  luckyElements: {
    luckyColors: string[];
    avoidColors: string[];
    luckyDays: string[];
    luckyDates: number[];
    avoidDates: number[];
    luckyProfessions: string[];
    friendlyNumbers: number[];
    neutralNumbers: number[];
    enemyNumbers: number[];
  };
  vastu: {
    kuaNumber: number | null;
    kuaProfile: KuaProfile | null;
    element: string;
    group: string;
    auspiciousDirections: string[];
    inauspiciousDirections: string[];
    defectTable: Array<{ directionHi: string; elementHi: string; flawHi: string; impactHi: string }>;
  };
  annualForecast: {
    currentYear: number;
    personalYear: number;
    qualitativePredictionHi: 'अनुकूल' | 'मिश्रित' | 'सावधानी';
    qualitativePredictionEn: 'Favorable' | 'Mixed' | 'Caution';
    theme: string;
  };
  ownerDecisions: {
    blessingYearsAdminNotice: string;
    eventYearsAdminNotice: string;
    isFormulaRegistered: boolean;
  };
}

/**
 * Builds the single-source NormalizedNumerologyReport object.
 */
export function buildNormalizedNumerologyReport(
  profile?: CompleteNumerologyProfile | null,
  personalDetails?: { name?: string; dob?: string; mobile?: string; gender?: string } | null,
  isAdmin: boolean = false
): NormalizedNumerologyReport {
  // 1. Resolve raw inputs without fallback
  const rawDob = (personalDetails?.dob || profile?.identity?.dob || profile?.identity?.standardDOB || '').trim();
  const parsedDob = parseIndianDate(rawDob);
  const hasValidDob = Boolean(parsedDob && parsedDob.isValid);

  const rawName = (personalDetails?.name || profile?.identity?.fullName || '').trim();
  const hasValidName = Boolean(
    rawName &&
    !['जातक', 'अतिथि', 'अतिथि उपयोगकर्ता', 'Guest', 'Guest User', 'User', 'Valued Seeker', 'जिज्ञासु', 'Anonymous'].includes(rawName)
  );

  const rawMobile = (personalDetails?.mobile || profile?.identity?.mobile || '').replace(/\D/g, '');
  const hasValidMobile = rawMobile.length === 10 && rawMobile !== '0000000000';

  const gender = ((personalDetails?.gender || profile?.identity?.gender || 'MALE') as 'MALE' | 'FEMALE' | 'OTHER');

  // 2. Core Numbers (strict arithmetic, zero fallback)
  let driver = 0;
  let conductor = 0;
  if (hasValidDob && parsedDob) {
    driver = parsedDob.day > 9 ? (parsedDob.day % 9 || 9) : parsedDob.day;
    conductor = calculateBhagyank(rawDob);
  } else if (profile?.coreNumbers?.mulank) {
    driver = profile.coreNumbers.mulank;
    conductor = profile.coreNumbers.bhagyank;
  }

  const EMPTY_PLANET_DEF: PlanetDefinition = {
    number: 0,
    planetEn: 'None',
    planetHi: 'अनिर्धारित',
    deity: 'None',
    element: 'None',
    day: 'None',
    color: 'None',
    gemstone: 'None',
    mantra: '',
    cosmicNature: 'वैध जन्मतिथि दर्ज करने पर ग्रहीय प्रभाव उपलब्ध होगा।',
    friendlyNumbers: [],
    neutralNumbers: [],
    enemyNumbers: [],
    careerResonances: []
  };

  const mPlanet = driver > 0 ? (PLANET_DEFINITIONS[driver] || EMPTY_PLANET_DEF) : EMPTY_PLANET_DEF;
  const bPlanet = conductor > 0 ? (PLANET_DEFINITIONS[conductor] || EMPTY_PLANET_DEF) : EMPTY_PLANET_DEF;
  const comb81 = (driver > 0 && conductor > 0)
    ? getCombination81(driver, conductor)
    : {
        code: '0-0',
        mulank: 0,
        bhagyank: 0,
        title: 'अमान्य जन्मतिथि',
        rulingPlanets: '—',
        positiveMeaning: 'मान्य जन्मतिथि आवश्यक है।',
        challengingTraits: '',
        careerGuidance: '',
        relationshipGuidance: '',
        materialSuccessFactor: '',
        sourceDocument: '',
        pageNumber: 0
      };

  // 3. Lo Shu Grids
  // Birth grid = DOB digits ONLY (zeros excluded)
  const birthGrid: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const dobDigits = hasValidDob && parsedDob
    ? rawDob.replace(/\D/g, '').split('').map(Number).filter(d => d >= 1 && d <= 9)
    : [];

  dobDigits.forEach(d => {
    birthGrid[d] = (birthGrid[d] || 0) + 1;
  });

  const birthPresent = hasValidDob ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => birthGrid[d] > 0) : [];
  const birthMissing = hasValidDob ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => birthGrid[d] === 0) : [1, 2, 3, 4, 5, 6, 7, 8, 9];

  // Enhanced grid = DOB digits + Driver + Conductor ONLY (Kua is strictly excluded!)
  const enhancedGrid: Record<number, number> = { ...birthGrid };
  if (hasValidDob && driver > 0 && conductor > 0) {
    enhancedGrid[driver] = (enhancedGrid[driver] || 0) + 1;
    enhancedGrid[conductor] = (enhancedGrid[conductor] || 0) + 1;
  }
  const enhancedPresent = hasValidDob ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => enhancedGrid[d] > 0) : [];
  const enhancedMissing = hasValidDob ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => enhancedGrid[d] === 0) : [1, 2, 3, 4, 5, 6, 7, 8, 9];

  // Repetition counts from DOB digits ONLY
  const dobRepetitions = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => ({
    digit,
    count: birthGrid[digit] || 0
  }));
  const repeatedDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => (birthGrid[d] || 0) >= 2);

  // Plane coverage (1 of 3 = 33%, 2 of 3 = 67%, 3 of 3 = 100%)
  const PLANE_DEFS = [
    { id: 'thought', nameHi: 'सोच का पैटर्न (मानसिक तल)', nameEn: 'Mental Plane', digits: [4, 9, 2] },
    { id: 'will', nameHi: 'इच्छाशक्ति तल', nameEn: 'Emotional / Will Plane', digits: [3, 5, 7] },
    { id: 'action', nameHi: 'कर्म तल (व्यावहारिक)', nameEn: 'Practical / Action Plane', digits: [8, 1, 6] },
    { id: 'vision', nameHi: 'दूरदर्शिता तल (Thought)', nameEn: 'Thought Plane', digits: [4, 3, 8] },
    { id: 'determination', nameHi: 'दृढ़ संकल्प तल (Will)', nameEn: 'Will Plane', digits: [9, 5, 1] },
    { id: 'activity', nameHi: 'सक्रियता तल (Action)', nameEn: 'Activity Plane', digits: [2, 7, 6] },
    { id: 'rajyoga_golden', nameHi: 'स्वर्ण राजयोग (Golden Plane)', nameEn: 'Golden Rajyoga Plane', digits: [4, 5, 6] },
    { id: 'rajyoga_silver', nameHi: 'रजत राजयोग (Silver Plane)', nameEn: 'Silver Rajyoga Plane', digits: [2, 5, 8] }
  ];

  const planes: GridPlaneCoverage[] = PLANE_DEFS.map(p => {
    // Check against enhanced grid presence (DOB + Mulank + Bhagyank)
    const presentInPlane = p.digits.filter(d => enhancedGrid[d] > 0);
    const missingInPlane = p.digits.filter(d => enhancedGrid[d] === 0);
    const presentCount = presentInPlane.length;
    const coveragePct = Math.round((presentCount / p.digits.length) * 100);

    // Check against DOB-only birth grid presence
    const birthPresentInPlane = p.digits.filter(d => birthGrid[d] > 0);
    const birthMissingInPlane = p.digits.filter(d => birthGrid[d] === 0);
    const birthPresentCount = birthPresentInPlane.length;
    const birthCoveragePct = Math.round((birthPresentCount / p.digits.length) * 100);

    const status: 'Complete' | 'Partial' | 'Missing' =
      presentCount === p.digits.length ? 'Complete' : presentCount > 0 ? 'Partial' : 'Missing';

    return {
      id: p.id,
      nameHi: p.nameHi,
      nameEn: p.nameEn,
      digits: p.digits,
      presentDigits: presentInPlane,
      missingDigits: missingInPlane,
      presentCount,
      coveragePct,
      birthPresentDigits: birthPresentInPlane,
      birthMissingDigits: birthMissingInPlane,
      birthPresentCount,
      birthCoveragePct,
      basisLabel: 'Enhanced grid coverage (DOB + Mulank + Bhagyank)',
      status
    };
  });

  // 4. Mobile Analysis without artificial caps/floors
  let mobileTotalSum = 0;
  let mobileRootNumber = 0;
  let isMobileFriendly = false;
  let positivePairsCount = 0;
  let neutralPairsCount = 0;
  let challengingPairsCount = 0;
  const pairsList: Array<{ pair: string; status: 'AUSPICIOUS' | 'NEUTRAL' | 'CHALLENGING'; meaning: string }> = [];

  if (hasValidMobile) {
    const digits = rawMobile.split('').map(Number);
    mobileTotalSum = digits.reduce((a, b) => a + b, 0);
    let r = mobileTotalSum;
    while (r > 9) {
      r = r.toString().split('').map(Number).reduce((a, b) => a + b, 0);
    }
    mobileRootNumber = r;
    isMobileFriendly = (mPlanet.friendlyNumbers || [1, 5, 6]).includes(mobileRootNumber);

    // Extract adjacent pairs
    for (let i = 0; i < rawMobile.length - 1; i++) {
      const pair = rawMobile.slice(i, i + 2);
      const isAuspicious = ['15', '51', '56', '65', '19', '91', '35', '53', '55'].includes(pair);
      const isChallenging = ['16', '61', '58', '85', '48', '84', '00', '09', '90'].includes(pair);
      const status = isAuspicious ? 'AUSPICIOUS' : isChallenging ? 'CHALLENGING' : 'NEUTRAL';
      if (status === 'AUSPICIOUS') positivePairsCount++;
      else if (status === 'CHALLENGING') challengingPairsCount++;
      else neutralPairsCount++;

      pairsList.push({
        pair,
        status,
        meaning: isAuspicious
          ? 'सकारात्मक प्रगति व शुभ ऊर्जा'
          : isChallenging
          ? 'सावधानी व संतुलन अपेक्षित'
          : 'संतुलित सामान्य प्रभाव'
      });
    }
  }

  // 5. Name Analysis
  let chaldeanSum = 0;
  let chaldeanRoot = 0;
  if (hasValidName) {
    chaldeanSum = calculateChaldeanSum(rawName);
    let r = chaldeanSum;
    while (r > 9) {
      r = r.toString().split('').map(Number).reduce((a, b) => a + b, 0);
    }
    chaldeanRoot = r;
  }

  const penColorHi = (driver === 5 || conductor === 5)
    ? 'हरे रंग की कलम'
    : (driver === 1 || conductor === 1)
    ? 'लाल या सुनहरे रंग की कलम'
    : (driver === 6 || conductor === 6)
    ? 'नीले या सफेद रंग की कलम'
    : 'नीले रंग की कलम';

  const penColorEn = (driver === 5 || conductor === 5)
    ? 'green ink pen'
    : (driver === 1 || conductor === 1)
    ? 'red or golden ink pen'
    : (driver === 6 || conductor === 6)
    ? 'blue or white ink pen'
    : 'blue ink pen';

  // 6. Kua & Vastu (Kua strictly calculated and kept in Vastu, separate from Enhanced Grid)
  let kuaProfile: KuaProfile | null = null;
  let kuaNumber: number | null = null;
  if (hasValidDob && parsedDob) {
    kuaProfile = calculateKuaNumber(parsedDob.year, gender);
    kuaNumber = kuaProfile.kuaNumber;
  }

  // 7. Annual Forecast: Qualitative label without percentages
  const currentYear = new Date().getFullYear();
  const personalYear = hasValidDob ? calculatePersonalYearNumber(rawDob, currentYear) : 0;
  const qualitativePredictionHi = [1, 3, 5, 6].includes(personalYear) ? 'अनुकूल' : [2, 7, 9].includes(personalYear) ? 'मिश्रित' : 'सावधानी';
  const qualitativePredictionEn = qualitativePredictionHi === 'अनुकूल' ? 'Favorable' : qualitativePredictionHi === 'मिश्रित' ? 'Mixed' : 'Caution';

  const defectTable = [
    { directionHi: 'उत्तर (North)', elementHi: 'जल', flawHi: 'अवरोध या भारी कचरा', impactHi: 'करियर व आमदनी में रुकावट' },
    { directionHi: 'उत्तर-पूर्व (NE)', elementHi: 'ईशान', flawHi: 'भारी सामान या शौचालय', impactHi: 'मानसिक तनाव व भ्रम' },
    { directionHi: 'पूर्व (East)', elementHi: 'वायु', flawHi: 'बंद दीवार या अंधेरा', impactHi: 'सामाजिक सम्मान में कमी' },
    { directionHi: 'दक्षिण-पूर्व (SE)', elementHi: 'अग्नि', flawHi: 'जल स्रोत या नीला रंग', impactHi: 'नकद धन का अचानक क्षय' },
    { directionHi: 'दक्षिण (South)', elementHi: 'अग्नि', flawHi: 'गड्ढा या खुलापन', impactHi: 'प्रसिद्धि व पहचान में रुकावट' },
    { directionHi: 'दक्षिण-पश्चिम (SW)', elementHi: 'पृथ्वी', flawHi: 'कट या हल्का होना', impactHi: 'रिश्तों व स्थिरता में दरार' },
    { directionHi: 'पश्चिम (West)', elementHi: 'धातु', flawHi: 'गंदगी या दोष', impactHi: 'मुनाफे और लाभ में देरी' },
    { directionHi: 'उत्तर-पश्चिम (NW)', elementHi: 'वायु', flawHi: 'भारी निर्माण', impactHi: 'सहयोगियों की मदद में कमी' }
  ];

  return {
    identity: {
      fullName: rawName || (hasValidDob ? 'जातक' : 'जिज्ञासु'),
      dob: hasValidDob && parsedDob ? `${parsedDob.day.toString().padStart(2, '0')}/${parsedDob.month.toString().padStart(2, '0')}/${parsedDob.year}` : '',
      standardDOB: hasValidDob && parsedDob ? `${parsedDob.day.toString().padStart(2, '0')}/${parsedDob.month.toString().padStart(2, '0')}/${parsedDob.year}` : '',
      gender,
      mobile: hasValidMobile ? rawMobile : '',
      hasValidDob,
      hasValidMobile,
      hasValidName
    },
    coreNumbers: {
      driver,
      conductor,
      driverPlanet: mPlanet.planetHi,
      conductorPlanet: bPlanet.planetHi,
      rulingPlanetDef: mPlanet,
      conductorPlanetDef: bPlanet,
      combination81Title: comb81.title,
      combination81Meaning: comb81.positiveMeaning
    },
    loshu: {
      birthGrid,
      birthPresent,
      birthMissing,
      enhancedGrid,
      enhancedPresent,
      enhancedMissing,
      dobRepetitions,
      repeatedDigits,
      planes
    },
    mobile: {
      number: hasValidMobile ? rawMobile : '',
      isValid: hasValidMobile,
      totalSum: mobileTotalSum,
      rootNumber: mobileRootNumber,
      isFriendly: isMobileFriendly,
      compatibilityLabel: isMobileFriendly ? 'अनुकूल कम्पाउंड' : 'सामान्य कम्पाउंड',
      pairsCount: pairsList.length,
      positivePairsCount,
      neutralPairsCount,
      challengingPairsCount,
      formulaDescription: hasValidMobile
        ? `योग गणना: कुल 10 अंकों का जोड़ ${mobileTotalSum} ➔ एकल मूलांक ${mobileRootNumber} (${mPlanet.friendlyNumbers.includes(mobileRootNumber) ? 'मित्र अंक' : 'सामान्य'}). युग्म: ${positivePairsCount} शुभ, ${neutralPairsCount} सामान्य, ${challengingPairsCount} सावधानी.`
        : '',
      pairsList
    },
    name: {
      name: rawName,
      isValid: hasValidName,
      chaldeanSum,
      chaldeanRoot,
      writingProtocol: {
        days: 41,
        dailyCount: 108,
        penColorHi,
        penColorEn,
        angle: '15° से 30° ऊपर की ओर',
        storageDirection: 'North / East'
      }
    },
    luckyElements: {
      luckyColors: [mPlanet.color],
      avoidColors: ['काला', 'गहरा लाल'],
      luckyDays: [mPlanet.day, bPlanet.day],
      luckyDates: [driver, driver + 9, driver + 18].filter(d => d <= 31),
      avoidDates: [4, 8, 13, 22, 26, 31],
      luckyProfessions: mPlanet.careerResonances || ['वाणिज्य', 'आईटी', 'परामर्श'],
      friendlyNumbers: mPlanet.friendlyNumbers || [1, 5, 6],
      neutralNumbers: mPlanet.neutralNumbers || [7],
      enemyNumbers: mPlanet.enemyNumbers || [4, 8]
    },
    vastu: {
      kuaNumber,
      kuaProfile,
      element: kuaProfile?.element || '—',
      group: kuaProfile?.group || '—',
      auspiciousDirections: kuaProfile ? Object.values(kuaProfile.favourableDirections || {}) : [],
      inauspiciousDirections: kuaProfile ? Object.values(kuaProfile.unfavourableDirections || {}) : [],
      defectTable
    },
    annualForecast: {
      currentYear,
      personalYear,
      qualitativePredictionHi,
      qualitativePredictionEn,
      theme: hasValidDob ? `व्यक्तिगत वर्ष ${personalYear} का चक्र` : 'वैध जन्मतिथि आवश्यक'
    },
    ownerDecisions: {
      blessingYearsAdminNotice: 'इस सेक्शन का नियम अभी रजिस्टर नहीं है',
      eventYearsAdminNotice: 'इस सेक्शन का नियम अभी रजिस्टर नहीं है',
      isFormulaRegistered: false
    }
  };
}
