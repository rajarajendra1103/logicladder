import type { ChallengeCheck } from '../data/types';

export interface CheckResult {
  id: string;
  label: string;
  passed: boolean;
}

export function sanitizeHtmlSnippet(raw: string): string {
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

export function sanitizeCssSnippet(raw: string): string {
  return raw.replace(/<\/style>/gi, '').replace(/expression\s*\(/gi, '');
}

export function buildSandboxDocument(
  rawHtml: string,
  rawCss: string,
  isFullDocument = false
): string {
  const safeHtml = sanitizeHtmlSnippet(rawHtml);
  const safeCss = sanitizeCssSnippet(rawCss);
  const baseStyles = `
    * { box-sizing: border-box; }
    body {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      margin: 14px;
      color: #1f1d1a;
      background: #ffffff;
      font-size: 14px;
      line-height: 1.5;
    }
  `;

  if (isFullDocument && /<html[\s>]/i.test(safeHtml)) {
    const styleBlock = `<style>${baseStyles}\n${safeCss}</style>`;
    if (/<\/head>/i.test(safeHtml)) {
      return safeHtml.replace(/<\/head>/i, `${styleBlock}</head>`);
    }
    return `${styleBlock}${safeHtml}`;
  }

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>${baseStyles}\n${safeCss}</style>
  </head>
  <body>
    ${safeHtml}
  </body>
</html>`;
}

function parseNumericPx(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function getStyleValue(
  el: Element,
  property: string,
  win: Window
): string {
  const computed = win.getComputedStyle(el);
  const camel = property.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
  const raw =
    computed.getPropertyValue(property) ||
    (computed as unknown as Record<string, string>)[camel] ||
    '';
  const trimmed = raw.trim();
  if (
    property === 'align-self' ||
    property === 'align-items' ||
    property === 'justify-content' ||
    property === 'align-content'
  ) {
    if (trimmed === 'flow-end') return 'flex-end';
    if (trimmed === 'flow-start') return 'flex-start';
  }
  return trimmed;
}

export function evaluateChallengeChecks(
  rawHtml: string,
  doc: Document | null,
  win: Window | null,
  checks: ChallengeCheck[],
  rawCss = ''
): CheckResult[] {
  return checks.map((check) => {
    let passed = false;

    try {
      if (check.type === 'doctype') {
        passed = /<!doctype\s+html\s*>/i.test(rawHtml);
      } else if (check.type === 'comment') {
        passed = /<!--[\s\S]*?-->/.test(rawHtml);
      } else if (check.type === 'htmlText') {
        passed = new RegExp(check.pattern, 'i').test(rawHtml);
      } else if (check.type === 'cssText') {
        passed = new RegExp(check.pattern, 'i').test(rawCss);
      } else if (doc) {
        if (check.type === 'selector') {
          const matches = doc.querySelectorAll(check.selector);
          passed = matches.length >= (check.minCount ?? 1);
        } else if (check.type === 'textContains') {
          const el = doc.querySelector(check.selector);
          passed = el !== null && (el.textContent ?? '').toLowerCase().includes(check.text.toLowerCase());
        } else if (check.type === 'attribute') {
          const el = doc.querySelector(check.selector);
          if (el) {
            const val = el.getAttribute(check.attr);
            if (check.equals !== undefined) {
              passed = (val ?? '').trim().toLowerCase() === check.equals.toLowerCase();
            } else if (check.includes !== undefined) {
              passed = (val ?? '').toLowerCase().includes(check.includes.toLowerCase());
            } else {
              passed = val !== null && val.trim().length > 0;
            }
          }
        } else if (check.type === 'computed' && win) {
          const el = doc.querySelector(check.selector);
          if (el) {
            const val = getStyleValue(el, check.property, win);
            passed = true;
            if (check.equals !== undefined) {
              passed = passed && val.toLowerCase() === check.equals.toLowerCase();
            }
            if (check.includes !== undefined) {
              passed = passed && val.toLowerCase().includes(check.includes.toLowerCase());
            }
            if (check.notEquals !== undefined) {
              passed = passed && val.toLowerCase() !== check.notEquals.toLowerCase();
            }
            if (check.minNumericPx !== undefined) {
              const num = parseNumericPx(val);
              passed = passed && !Number.isNaN(num) && num >= check.minNumericPx;
            }
            if (check.maxNumericPx !== undefined) {
              const num = parseNumericPx(val);
              passed = passed && !Number.isNaN(num) && num <= check.maxNumericPx;
            }
          }
        } else if (check.type === 'computedMatch' && win) {
          const elA = doc.querySelector(check.selectorA);
          const elB = doc.querySelector(check.selectorB);
          if (elA && elB) {
            const valA = getStyleValue(elA, check.propertyA, win);
            const valB = getStyleValue(elB, check.propertyB, win);
            passed = valA.length > 0 && valA === valB;
          }
        }
      }
    } catch {
      passed = false;
    }

    return {
      id: check.id,
      label: check.label,
      passed,
    };
  });
}
