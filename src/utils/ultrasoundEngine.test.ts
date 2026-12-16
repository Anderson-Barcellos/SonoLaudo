import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_MODEL_OPTIONS,
  EXAM_MODALITIES,
  createInitialOrganStates,
  calculateExamProgress,
  needsGallbladderConfirmation,
  buildStandardizedPromptPayload,
  resolveModelSelection,
  synthesizeDeterministicReport,
  parseVoiceCommand,
  buildLiveDraftPreview,
  formatClinicalDictation,
  getOrganDictationTemplates,
} from './ultrasoundEngine';

test('Abdome Total has 9 organs matching reference UI', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total');
  assert.ok(abdome);
  assert.equal(abdome.organs.length, 9);
  assert.equal(abdome.organs[0].name, 'Fígado');
  assert.equal(abdome.organs[1].name, 'Vesícula Biliar');
  assert.equal(abdome.organs[2].name, 'Pâncreas');
});

test('calculateExamProgress tracks normal, findings, and pending organs accurately', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;
  const states = createInitialOrganStates(abdome);

  // Initially 0 covered, 9 pending
  const initialProgress = calculateExamProgress(abdome, states, 'vesicula');
  assert.equal(initialProgress.coveredOrgans, 0);
  assert.equal(initialProgress.pendingCount, 9);
  assert.equal(initialProgress.percentage, 0);
  assert.equal(initialProgress.nextPendingOrgan?.id, 'pancreas');

  // Mark Fígado normal and Vesícula Biliar with Colelitíase + Espessamento Parietal
  states['figado'].isNormal = true;
  states['vesicula'].selectedFindingIds = ['colelitiase', 'espessamento_parietal'];

  const updatedProgress = calculateExamProgress(abdome, states, 'vesicula');
  assert.equal(updatedProgress.normalCount, 1);
  assert.equal(updatedProgress.withFindingsCount, 1);
  assert.equal(updatedProgress.coveredOrgans, 2);
  assert.equal(updatedProgress.pendingCount, 7);
  assert.equal(updatedProgress.totalRecords, 3); // 1 normal + 2 findings
  assert.equal(updatedProgress.percentage, 22);
});

test('needsGallbladderConfirmation detects when gallbladder is unaddressed in Abdome Total', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;
  const states = createInitialOrganStates(abdome);
  assert.equal(needsGallbladderConfirmation('abdome_total', states), true);

  states['vesicula'].isNormal = true;
  assert.equal(needsGallbladderConfirmation('abdome_total', states), false);
});

test('synthesizeDeterministicReport follows mandatory Markdown rules, correlations, and surgery rules', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;
  const states = createInitialOrganStates(abdome);

  // Select Esteatose Grau II in Fígado and Colecistectomia in Vesícula
  states['figado'].selectedFindingIds = ['esteatose_moderada'];
  states['vesicula'].selectedFindingIds = ['colecistectomia'];

  const report = synthesizeDeterministicReport(abdome, states);

  // Must start with ### Ultrassonografia de Abdome Total
  assert.ok(report.startsWith('### Ultrassonografia de Abdome Total'));
  // Must include **Descrição Técnica:** and **Achados Sonográficos:**
  assert.ok(report.includes('**Descrição Técnica:**'));
  assert.ok(report.includes('**Achados Sonográficos:**'));
  // Must correlate Hepatic steatosis with Pancreas visualization limitation
  assert.ok(
    report.includes(
      '**Pâncreas:** Visualização parcialmente limitada pela interposição gasosa e pela atenuação acústica secundária ao aumento da ecogenicidade hepática'
    )
  );
  // Must mention prior surgery in Impressão Diagnóstica
  assert.ok(report.includes('Sinais de colecistectomia prévia.'));
});

test('buildStandardizedPromptPayload formats standardized technical descriptors and verbosity', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;
  const states = createInitialOrganStates(abdome);
  states['vesicula'].selectedFindingIds = ['colelitiase'];
  states['vesicula'].findingMeasurements['colelitiase'] = 'cálculo de 1,2 cm';

  const payload = buildStandardizedPromptPayload(abdome, states, undefined, 'detalhado');
  assert.ok(payload.includes('sombra acústica posterior definida'));
  assert.ok(payload.includes('medida fornecida pelo usuário: cálculo de 1,2 cm'));
  assert.ok(payload.includes('NÍVEL DE VERBOSIDADE: DETALHADO'));
});

test('AI_MODEL_OPTIONS and resolveModelSelection configure LOW for Lite/Flash and MEDIUM for Argon', () => {
  assert.equal(AI_MODEL_OPTIONS.length, 3);
  assert.deepEqual(
    AI_MODEL_OPTIONS.map((m) => m.id),
    ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-4-argon']
  );

  const lite = resolveModelSelection('gemini-3.1-flash-lite');
  assert.equal(lite.sdkModel, 'gemini-3.1-flash-lite');
  assert.equal(lite.thinkingLevel, 'LOW');

  const flash = resolveModelSelection('gemini-flash-latest');
  assert.equal(flash.sdkModel, 'gemini-flash-latest');
  assert.equal(flash.thinkingLevel, 'LOW');

  const argon = resolveModelSelection('gemini-4-argon');
  assert.equal(argon.sdkModel, 'gemini-4-argon');
  assert.equal(argon.thinkingLevel, 'MEDIUM');
});

test('parseVoiceCommand recognizes organ normal, findings, and global workflow commands', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;

  const cmdOrganNormal = parseVoiceCommand('Fígado normal', abdome, 'vesicula');
  assert.deepEqual(cmdOrganNormal, {
    type: 'MARK_ORGAN_NORMAL',
    organId: 'figado',
    organName: 'Fígado',
  });

  const cmdFinding = parseVoiceCommand('Colelitíase', abdome, 'vesicula');
  assert.deepEqual(cmdFinding, {
    type: 'TOGGLE_FINDING',
    organId: 'vesicula',
    organName: 'Vesícula Biliar',
    findingId: 'colelitiase',
    findingLabel: 'Colelitíase',
  });

  const cmdGenerate = parseVoiceCommand('Gerar laudo agora', abdome, 'vesicula');
  assert.deepEqual(cmdGenerate, { type: 'GENERATE_REPORT' });

  const cmdAllNormal = parseVoiceCommand('Todos normais', abdome, 'vesicula');
  assert.deepEqual(cmdAllNormal, { type: 'MARK_ALL_NORMAL' });
});

test('buildLiveDraftPreview returns live structured items for evaluated organs', () => {
  const abdome = EXAM_MODALITIES.find((m) => m.id === 'abdome_total')!;
  const states = createInitialOrganStates(abdome);
  assert.equal(buildLiveDraftPreview(abdome, states).length, 0);

  states['figado'].isNormal = true;
  states['vesicula'].selectedFindingIds = ['colelitiase'];
  states['vesicula'].findingMeasurements['colelitiase'] = '1,1 cm';

  const preview = buildLiveDraftPreview(abdome, states);
  assert.equal(preview.length, 2);
  assert.equal(preview[0].organTitle, 'Fígado');
  assert.equal(preview[0].status, 'normal');
  assert.equal(preview[1].organTitle, 'Vesícula Biliar e Vias Biliares');
  assert.equal(preview[1].status, 'findings');
  assert.ok(preview[1].summaryText.includes('Colelitíase (1,1 cm)'));
});

test('formatClinicalDictation normalizes medical units and spoken punctuation in pt-BR', () => {
  const step1 = formatClinicalDictation(
    '',
    'pequena lâmina líquida no espaço de morrison vírgula medindo 12 milímetros ponto final'
  );
  assert.equal(
    step1,
    'Pequena lâmina líquida no espaço de Morrison, medindo 12 mm.'
  );

  const step2 = formatClinicalDictation(
    step1,
    'sem sinais de hiperemia ao doppler colorido'
  );
  assert.equal(
    step2,
    'Pequena lâmina líquida no espaço de Morrison, medindo 12 mm. Sem sinais de hiperemia ao Doppler colorido.'
  );

  const templates = getOrganDictationTemplates('observacoes');
  assert.ok(templates.length >= 3);
});

