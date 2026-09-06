#!/usr/bin/env node
/**
 * Source validator for main_mast modules.
 * Reads module sources as text; does not render geometry.
 *
 * Usage: node main_mast/tools/validate-sources.js
 */
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const MODULES_DIR = join(ROOT, 'js/modules');
const CONFIRMED_PATH = join(ROOT, 'js/dimensions/confirmed.js');
const DRAFT_PATH = join(ROOT, 'js/dimensions/draft.js');
const UNITS_PATH = join(ROOT, 'js/core/units.js');
const RENDER_CONFIG_PATH = join(ROOT, 'js/core/render-config.js');

const ALLOWED_LITERALS = new Set(['0', '1', '2']);
const SOURCE_PATTERN = /\/\/\s*(src:|MISSING:|derived from)|\/\*\*[\s\S]*?\bsrc:/;

const RULE3_LINEAR_KEYWORDS = [
  'Height', 'Width', 'Length', 'Diameter', 'Dia', 'Radius',
  'Span', 'Elevation', 'Depth', 'Side', 'Spacing', 'Offset',
];

const EXCLUDED_NAME_MARKERS = [
  'SCALE', 'SEGMENTS', 'ROUGHNESS', 'METALNESS', 'OPACITY', 'COLOR',
  'COUNT', 'MIN_', 'MAX_', 'INDEX', 'RATIO', 'FACTOR', 'QTY',
];

const FORBIDDEN_WORDS = [
  'approx', 'typical', 'assumed', 'estimated', 'placeholder',
  'default', 'fallback', 'примерно', 'типовой', 'ориентировочно',
];

/** @type {Array<{file: string, line: number, rule: string, message: string, severity: 'error'|'warning', context?: string}>} */
const findings = [];

/** @type {Map<string, string[]>} */
const fileLines = new Map();

/**
 * @param {string} file
 * @param {number} line
 * @param {string} rule
 * @param {string} message
 * @param {'error'|'warning'} [severity]
 */
function report(file, line, rule, message, severity = 'error') {
  const lines = fileLines.get(file) || [];
  const start = Math.max(0, line - 2);
  const end = Math.min(lines.length, line + 1);
  const context = lines.slice(start, end).map((text, idx) => {
    const num = start + idx + 1;
    const marker = num === line ? '>' : ' ';
    return `${marker} ${String(num).padStart(4)} | ${text}`;
  }).join('\n');

  findings.push({ file, line, rule, message, severity, context });
}

/**
 * @param {string} line
 * @param {string} prevLine
 * @returns {boolean}
 */
function hasSourceComment(line, prevLine) {
  return SOURCE_PATTERN.test(line) || SOURCE_PATTERN.test(prevLine);
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isCommentLine(line) {
  const trimmed = line.trim();
  return trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/**');
}

/**
 * @param {string} line
 * @returns {string}
 */
function stripStringsAndComments(line) {
  let out = line.replace(/\/\/.*$/, '');
  out = out.replace(/'(?:\\.|[^'\\])*'/g, "''");
  out = out.replace(/"(?:\\.|[^"\\])*"/g, '""');
  out = out.replace(/`(?:\\.|[^`\\])*`/g, '``');
  return out;
}

/**
 * @param {string[]} lines
 * @returns {number}
 */
function findConstantBlockEnd(lines) {
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*function\s+\w+/.test(lines[i])) {
      return i;
    }
  }
  return lines.length;
}

/**
 * @param {string} name
 * @returns {boolean}
 */
function isExcludedFromRule3(name) {
  return EXCLUDED_NAME_MARKERS.some((marker) => name.includes(marker));
}

/**
 * @param {string} name
 * @returns {boolean}
 */
function isLinearDimensionName(name) {
  if (isExcludedFromRule3(name)) return false;
  return RULE3_LINEAR_KEYWORDS.some((keyword) => name.includes(keyword));
}

/**
 * Mask scientific-notation literals so Rule 1 does not split them.
 * @param {string} code
 * @returns {string}
 */
function maskScientificNotation(code) {
  return code.replace(
    /(?:^|[^\w.])(-?(?:\d+\.?\d*|\d*\.\d+)[eE][+-]?\d+)(?=[^\w.]|\s|$)/g,
    (match) => match.replace(/[0-9.eE+-]+/g, 'N')
  );
}

/**
 * @param {string} code
 * @param {number} matchIndex
 * @param {string} token
 * @returns {boolean}
 */
function isAllowedMathCoefficient(code, matchIndex, token) {
  if (token !== '0.5') return false;
  const slice = code.slice(Math.max(0, matchIndex - 48), matchIndex + token.length + 12);
  if (/\.multiplyScalar\s*\(\s*0\.5\s*\)/.test(slice)) return true;
  if (/\.lerp(?:Vectors)?\s*\([^)]*,\s*0\.5\s*\)/.test(slice)) return true;
  if (/\.add\s*\([^)]*\)\.multiplyScalar\s*\(\s*0\.5\s*\)/.test(slice)) return true;
  if (/\([^)]+\)\s*\*\s*0\.5\b/.test(slice)) return true;
  if (/\)\s*\/\s*2\b/.test(code.slice(matchIndex, matchIndex + 4))) return true;
  return false;
}

/**
 * @param {string[]} lines
 * @param {number} openLineIdx
 * @returns {boolean}
 */
function hasSourceNearObjectOpen(lines, openLineIdx) {
  for (let j = Math.max(0, openLineIdx - 3); j <= openLineIdx; j++) {
    if (SOURCE_PATTERN.test(lines[j])) return true;
  }
  return false;
}

/**
 * @param {string[]} lines
 * @param {number} lineIdx
 * @returns {boolean}
 */
function isInsideSourcedObject(lines, lineIdx) {
  let depth = 0;
  /** @type {boolean[]} */
  const sourcedAtDepth = [false];

  for (let i = 0; i <= lineIdx; i++) {
    const line = lines[i];
    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;

    for (let o = 0; o < opens; o++) {
      depth += 1;
      const localSource = hasSourceNearObjectOpen(lines, i);
      sourcedAtDepth[depth] = localSource || sourcedAtDepth[depth - 1];
    }
    for (let c = 0; c < closes; c++) {
      depth = Math.max(0, depth - 1);
    }
  }

  return sourcedAtDepth[depth] || false;
}

/**
 * Group-level // src: headers (confirmed.js and nested catalog objects).
 * @param {string[]} lines
 * @param {number} lineIdx
 * @returns {boolean}
 */
function hasActiveGroupSource(lines, lineIdx) {
  let active = false;

  for (let i = 0; i <= lineIdx; i++) {
    const trimmed = lines[i].trim();

    if (trimmed === '') {
      active = false;
      continue;
    }

    if (/^\/\/\s*---/.test(trimmed)) {
      active = false;
      continue;
    }

    if (/^\/\/\s*(src:|derived from)/.test(trimmed) && !/^\s*\w+\s*:/.test(lines[i])) {
      active = true;
      continue;
    }

    if (/^\/\*\*[\s\S]*?\bsrc:/.test(trimmed)) {
      active = true;
    }
  }

  return active;
}

/**
 * @param {string[]} lines
 * @param {number} lineIdx
 * @returns {boolean}
 */
function hasEffectiveSource(lines, lineIdx) {
  const line = lines[lineIdx];
  const prevLine = lineIdx > 0 ? lines[lineIdx - 1] : '';
  if (hasSourceComment(line, prevLine)) return true;
  if (isInsideSourcedObject(lines, lineIdx)) return true;
  if (hasActiveGroupSource(lines, lineIdx)) return true;
  return false;
}

/**
 * Rule 1 — numeric literals outside constant block in build-related code.
 * @param {string} file
 * @param {string[]} lines
 */
function checkNumericLiterals(file, lines) {
  if (file === 'js/core/render-config.js') return;

  const blockEnd = findConstantBlockEnd(lines);

  for (let i = blockEnd; i < lines.length; i++) {
    const raw = lines[i];
    if (isCommentLine(raw)) continue;

    const code = maskScientificNotation(stripStringsAndComments(raw));
    if (!code.trim()) continue;

    if (/\bGEOMETRY_EPSILON\b/.test(code)) continue;
    if (/\bRENDER_CONFIG\./.test(code)) continue;

    const plainNumberPattern = /(?:^|[^\w.])(0x[0-9a-fA-F]+|\d+\.\d+|\d+)(?:[^\w.]|\s|$)/g;
    let match;
    while ((match = plainNumberPattern.exec(code)) !== null) {
      const token = match[1];
      if (ALLOWED_LITERALS.has(token)) continue;

      const matchIndex = match.index + (match[0].startsWith(match[1]) ? 0 : 1);
      const before = code.slice(Math.max(0, matchIndex - 12), matchIndex);
      const sliceAround = code.slice(Math.max(0, matchIndex - 3), matchIndex + token.length + 3);

      if (/Math\s*\.\s*PI/.test(before + token)) continue;
      if (/\/\s*[23]\b/.test(sliceAround)) continue;
      if (token === '0' && /\.\s*$/.test(before)) continue;
      if (isAllowedMathCoefficient(code, matchIndex, token)) continue;

      report(
        file,
        i + 1,
        'Rule 1',
        `Numeric literal "${token}" outside constant block`
      );
    }
  }
}

/**
 * Rule 2 — leaf numeric/null values must carry source comments.
 * @param {string} file
 * @param {string[]} lines
 */
function checkConstantSources(file, lines) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const leafNumber = line.match(/^\s*([A-Za-z_]\w*)\s*:\s*(-?\d+(?:\.\d+)?)\s*,?\s*(?:\/\/.*)?$/);
    if (leafNumber) {
      if (!hasEffectiveSource(lines, i)) {
        report(
          file,
          i + 1,
          'Rule 2',
          `Leaf numeric field "${leafNumber[1]}" has no // src:, // MISSING:, or // derived from comment`
        );
      }
      continue;
    }

    const leafNull = line.match(/^\s*([A-Za-z_]\w*)\s*:\s*null\s*,?\s*(?:\/\/.*)?$/);
    if (leafNull) {
      if (!hasEffectiveSource(lines, i)) {
        report(
          file,
          i + 1,
          'Rule 2',
          `Leaf null field "${leafNull[1]}" has no // src:, // MISSING:, or // derived from comment`
        );
      }
      continue;
    }

    const topNumber = line.match(/^\s*const\s+([A-Za-z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)\s*;/);
    if (topNumber) {
      if (!hasEffectiveSource(lines, i)) {
        report(
          file,
          i + 1,
          'Rule 2',
          `Leaf numeric constant "${topNumber[1]}" has no // src:, // MISSING:, or // derived from comment`
        );
      }
      continue;
    }

    const topNull = line.match(/^\s*const\s+([A-Za-z_]\w*)\s*=\s*null\s*;/);
    if (topNull) {
      if (!hasEffectiveSource(lines, i)) {
        report(
          file,
          i + 1,
          'Rule 2',
          `Leaf null constant "${topNull[1]}" has no // src:, // MISSING:, or // derived from comment`
        );
      }
    }
  }
}

/**
 * Rule 3 — linear dimension names with value < 20 suspected as metres.
 * @param {string} file
 * @param {string[]} lines
 */
function checkMetreSuspicion(file, lines) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevLine = i > 0 ? lines[i - 1] : '';

    const leafNumber = line.match(/^\s*([A-Za-z_]\w*)\s*:\s*(-?\d+(?:\.\d+)?)\s*,?\s*(?:\/\/.*)?$/);
    const topNumber = line.match(/^\s*const\s+([A-Za-z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)\s*;/);
    const match = leafNumber || topNumber;
    if (!match) continue;

    const name = match[1];
    const value = parseFloat(match[2]);
    if (!isLinearDimensionName(name)) continue;
    if (/\/\/\s*unit-ok/.test(line) || /\/\/\s*unit-ok/.test(prevLine)) continue;
    if (value <= 0 || value >= 20) continue;

    report(
      file,
      i + 1,
      'Rule 3',
      `Linear dimension "${name}" = ${value} — suspected metres (value < 20)`,
      'warning'
    );
  }
}

/**
 * Rule 4 — null constants used in arithmetic or geometry constructors.
 * @param {string} file
 * @param {string[]} lines
 */
function checkNullGeometryUsage(file, lines) {
  /** @type {Map<string, number>} */
  const nullConstants = new Map();

  lines.forEach((line, idx) => {
    const topNull = line.match(/^\s*const\s+([A-Za-z_]\w*)\s*=\s*null\s*;/);
    if (topNull) nullConstants.set(topNull[1], idx + 1);
  });

  const geometryPatterns = [
    /\*\s*[A-Za-z_]\w*/,
    /\/\s*[A-Za-z_]\w*/,
    /\+\s*[A-Za-z_]\w*/,
    /-\s*[A-Za-z_]\w*/,
    /new\s+THREE\.(?:Vector3|CylinderGeometry|BoxGeometry|SphereGeometry|TorusGeometry|ExtrudeGeometry|TubeGeometry|PlaneGeometry)\s*\(/,
    /\.(?:set|copy|multiplyScalar|lerp)\s*\(/,
  ];

  nullConstants.forEach((declLine, name) => {
    for (let i = 0; i < lines.length; i++) {
      const code = stripStringsAndComments(lines[i]);
      if (!code.includes(name)) continue;
      if (i + 1 === declLine) continue;
      if (/=\s*null\b/.test(lines[i])) continue;

      const usesName = new RegExp(`\\b${name}\\b`);
      if (!usesName.test(code)) continue;

      const isGeometryUse = geometryPatterns.some((re) => re.test(code));
      const inConstructorArg = new RegExp(`\\([^)]*\\b${name}\\b[^)]*\\)`).test(code);

      if (isGeometryUse || inConstructorArg) {
        report(
          file,
          i + 1,
          'Rule 4',
          `Null constant "${name}" (declared line ${declLine}) used in geometry/arithmetic`
        );
      }
    }
  });
}

/**
 * Rule 5 — forbidden words in comments and identifiers.
 * @param {string} file
 * @param {string[]} lines
 */
function checkForbiddenWords(file, lines) {
  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    FORBIDDEN_WORDS.forEach((word) => {
      const wordRe = new RegExp(word, 'i');

      if (wordRe.test(line)) {
        if (trimmed.startsWith('// CONFIRM ON SITE')) return;
        if (trimmed.startsWith('//') && trimmed.includes('CONFIRM ON SITE')) return;
        report(
          file,
          idx + 1,
          'Rule 5',
          `Forbidden word "${word}" in comment or code`
        );
      }

      const identMatches = line.matchAll(/\b([A-Za-z_]\w*)\b/g);
      for (const m of identMatches) {
        if (wordRe.test(m[1])) {
          report(
            file,
            idx + 1,
            'Rule 5',
            `Forbidden word "${word}" in identifier "${m[1]}"`
          );
        }
      }
    });
  });
}

/**
 * Draft rule — each numeric constant in DRAFT must have // DRAFT: with non-empty text.
 * @param {string} file
 * @param {string[]} lines
 */
function checkDraftComments(file, lines) {
  let inDraftBlock = false;
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevLine = i > 0 ? lines[i - 1] : '';

    if (!inDraftBlock && /^\s*const\s+DRAFT\s*=\s*\{/.test(line)) {
      inDraftBlock = true;
      braceDepth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      continue;
    }

    if (!inDraftBlock) continue;

    braceDepth += (line.match(/\{/g) || []).length;
    braceDepth -= (line.match(/\}/g) || []).length;
    if (braceDepth <= 0) {
      inDraftBlock = false;
      continue;
    }

    const leafNumber = line.match(/^\s*([A-Za-z_]\w*)\s*:\s*(-?\d+(?:\.\d+)?)\s*,?\s*(?:\/\/.*)?$/);
    if (!leafNumber) continue;

    const draftMatch = line.match(/\/\/\s*DRAFT:\s*(.+)/)
      || prevLine.match(/\/\/\s*DRAFT:\s*(.+)/);
    const draftText = draftMatch ? draftMatch[1].trim() : '';

    if (!draftText) {
      report(
        file,
        i + 1,
        'Draft rule',
        `Draft constant "${leafNumber[1]}" has no // DRAFT: comment with non-empty text`
      );
    }
  }
}

/**
 * @param {string} absPath
 */
function validateFile(absPath) {
  const rel = absPath.replace(`${ROOT}/`, '');
  const lines = readFileSync(absPath, 'utf8').split('\n');
  fileLines.set(rel, lines);

  if (rel === 'js/dimensions/draft.js') {
    checkDraftComments(rel, lines);
    checkNullGeometryUsage(rel, lines);
    checkForbiddenWords(rel, lines);
    return;
  }

  checkNumericLiterals(rel, lines);
  checkConstantSources(rel, lines);
  checkMetreSuspicion(rel, lines);
  checkNullGeometryUsage(rel, lines);
  checkForbiddenWords(rel, lines);
}

function main() {
  const moduleFiles = readdirSync(MODULES_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => join(MODULES_DIR, f));

  moduleFiles.push(CONFIRMED_PATH, DRAFT_PATH, UNITS_PATH, RENDER_CONFIG_PATH);

  moduleFiles.forEach(validateFile);

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warning');

  console.log('=== validate-sources.js ===');
  console.log(`Files scanned: ${moduleFiles.length}`);
  console.log(`Errors: ${errors.length}`);
  console.log(`Warnings: ${warnings.length}`);
  console.log('');

  if (findings.length === 0) {
    console.log('No violations found.');
    process.exit(0);
  }

  findings.forEach((f) => {
    const prefix = f.severity === 'warning' ? 'WARNING' : 'ERROR';
    console.log(`${prefix} [${f.rule}] ${f.file}:${f.line}`);
    console.log(`  ${f.message}`);
    if (f.context) {
      console.log(f.context);
    }
    console.log('');
  });

  process.exit(errors.length > 0 ? 1 : 0);
}

main();
