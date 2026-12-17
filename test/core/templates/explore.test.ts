import { describe, expect, it } from 'vitest';

import { getSkillTemplates } from '../../../src/core/shared/skill-generation.js';

const skill = getSkillTemplates().find(e => e.workflowId === 'explore')!.template;

const UNICODE_DIAGRAM_CHARACTER = /[\u2190-\u21ff\u2500-\u259f\u25a0-\u25ff]/;

function fencedBlockLines(body: string): Array<[number, string]> {
  const lines: Array<[number, string]> = [];
  let inFence = false;

  body.split('\n').forEach((line, index) => {
    if (line.trimStart().startsWith('```')) {
      inFence = !inFence;
      return;
    }
    if (inFence) {
      lines.push([index + 1, line]);
    }
  });

  return lines;
}

describe('explore templates', () => {
  // Regression for #983: the worked examples drew boxes and tables with
  // Unicode box-drawing, arrow, and marker glyphs. Agents copy those
  // examples verbatim, and on terminals that render the glyphs
  // double-width the right border of every padded box drifted loose.
  it('avoids Unicode diagram glyphs in fenced examples (#983)', () => {
    const offenders = fencedBlockLines(skill.instructions)
      .filter(([, line]) => UNICODE_DIAGRAM_CHARACTER.test(line))
      .map(([lineNumber, line]) => `${lineNumber}: ${line}`);

    expect(offenders, 'fenced examples must avoid Unicode diagram characters').toEqual([]);
  });
});
