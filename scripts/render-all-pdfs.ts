import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../src/i18n';
import { MasterReportUnified } from '../src/components/MasterReportUnified';
import { FreeNumerologyReport } from '../src/components/FreeNumerologyReport';
import { CompleteLoshuGridAnalysis } from '../src/components/CompleteLoshuGridAnalysis';
import MobileDiagnosticsPanel from '../src/components/MobileDiagnosticsPanel';
import { generateCompleteNumerologyProfile } from '../src/core';
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const ARTIFACTS_DIR = path.resolve('.aistudio/artifacts/brain/28b9d7b7-f6e5-41d2-8d4a-e3017e1c36f7');
const CHROME_BIN = '/usr/bin/chromium';

import { analyzeDateOfBirth, analyzeNameSystems, analyzeMobileNumber, generateRemedies } from '../src/services/numerologyEngine';

const goldenProfile = generateCompleteNumerologyProfile({
  name: 'Markandey Singh',
  dob: '1983-08-05',
  gender: 'MALE',
  mobile: '9519093555'
});

const personalDetails = {
  name: 'Markandey Singh',
  dob: '05/08/1983',
  mobile: '9519093555',
  gender: 'MALE' as const
};

const dobData = analyzeDateOfBirth('05/08/1983', 'Markandey Singh');
const nameData = analyzeNameSystems('Markandey Singh');
const mobileData = analyzeMobileNumber('9519093555');
const remedies = generateRemedies('05/08/1983', 'Markandey Singh');

function wrapInHtml(markup: string, title: string) {
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="https://cdn.tailwindcss.com"></script>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
body { font-family: 'Plus Jakarta Sans', sans-serif; background: #ffffff; color: #1e293b; margin: 0; padding: 24px; }
@page { size: A4; margin: 12mm 10mm; }
.print-avoid-break { break-inside: avoid; page-break-inside: avoid; }
</style>
</head>
<body class="bg-white text-slate-900 max-w-5xl mx-auto">
${markup}
</body>
</html>`;
}

const views = [
  {
    id: 'view1_mobile_diagnostics',
    title: 'Mobile Diagnostics Panel',
    element: React.createElement(MobileDiagnosticsPanel, {
      personalDetails,
      dobData,
      nameData,
      mobileData,
      remedies,
      isQuickMode: false
    })
  },
  {
    id: 'view2_complete_loshu',
    title: 'Complete Lo Shu Grid Analysis',
    element: React.createElement(CompleteLoshuGridAnalysis, {
      initialProfile: {
        name: 'Markandey Singh',
        dob: '05/08/1983',
        gender: 'MALE'
      }
    })
  },
  {
    id: 'view3_free_numerology_report',
    title: 'Free Vedic Numerology Report',
    element: React.createElement(FreeNumerologyReport, {
      profile: goldenProfile,
      personalDetails,
      onUpgradeToPremium: () => {}
    })
  },
  {
    id: 'view4_master_report_unified',
    title: '32-Chapter Master Consultation Dossier',
    element: React.createElement(MasterReportUnified, {
      profile: goldenProfile,
      personalDetails
    })
  }
];

console.log('============================================================');
console.log('RENDERING HIGH-FIDELITY VECTOR PDFS FOR ALL 4 VIEWS');
console.log('============================================================\n');

for (const v of views) {
  console.log(`Rendering ${v.title}...`);
  const markup = renderToStaticMarkup(
    React.createElement(LanguageProvider, null, v.element)
  );

  const htmlDoc = wrapInHtml(markup, v.title);
  const htmlPath = `/tmp/${v.id}.html`;
  fs.writeFileSync(htmlPath, htmlDoc);

  const pdfPath = path.join(ARTIFACTS_DIR, `${v.id}.pdf`);
  const cmd = `${CHROME_BIN} --headless --no-sandbox --disable-gpu --virtual-time-budget=6000 --print-to-pdf="${pdfPath}" "${htmlPath}"`;
  execSync(cmd, { stdio: 'pipe' });

  const stats = fs.statSync(pdfPath);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  const infoOutput = execSync(`pdfinfo "${pdfPath}"`, { encoding: 'utf-8' });
  const pagesMatch = infoOutput.match(/Pages:\s+(\d+)/);
  const pageCount = pagesMatch ? parseInt(pagesMatch[1], 10) : 1;

  console.log(`  Output: ${pdfPath}`);
  console.log(`  Size: ${sizeMb} MB (${stats.size} bytes)`);
  console.log(`  Pages: ${pageCount}`);

  // Extract 3 middle pages
  const mid = Math.floor(pageCount / 2);
  const middlePages = pageCount <= 3 ? [1, 2, 3].slice(0, pageCount) : [mid - 1, mid, mid + 1];

  for (const p of middlePages) {
    const imgPrefix = path.join(ARTIFACTS_DIR, `${v.id}_middle_p${p}`);
    execSync(`pdftoppm -png -r 150 -f ${p} -l ${p} "${pdfPath}" "${imgPrefix}"`, { stdio: 'pipe' });
  }

  // Cover image (page 1)
  const coverPrefix = path.join(ARTIFACTS_DIR, `${v.id}_cover_p1`);
  execSync(`pdftoppm -png -r 150 -f 1 -l 1 "${pdfPath}" "${coverPrefix}"`, { stdio: 'pipe' });
}

console.log('\nAll 4 views successfully rendered and extracted.');
