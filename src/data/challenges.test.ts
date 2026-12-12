import { CURRICULUM_CHAPTERS } from './curriculum';
import { buildSandboxDocument, evaluateChallengeChecks } from '../utils/sandboxPreview';

describe('All 86 lesson challenges (structural & CSS-rule solution checks)', () => {
  it('verifies every lesson solution passes all DOM, attribute, doctype, comment, htmlText, and cssText checks', () => {
    const parser = new DOMParser();

    for (const chapter of CURRICULUM_CHAPTERS) {
      for (const lesson of chapter.lessons) {
        const { challenge } = lesson;
        const docHtml = buildSandboxDocument(
          challenge.solutionHtml,
          challenge.solutionCss,
          challenge.isFullDocument
        );
        const doc = parser.parseFromString(docHtml, 'text/html');
        const staticChecks = challenge.checks.filter(
          (c) => c.type !== 'computed' && c.type !== 'computedMatch'
        );

        if (staticChecks.length === 0) continue;

        const results = evaluateChallengeChecks(
          challenge.solutionHtml,
          doc,
          null,
          staticChecks,
          challenge.solutionCss
        );

        for (const res of results) {
          expect(res.passed, `${lesson.id} check "${res.label}" failed`).toBe(true);
        }
      }
    }
  });
});
