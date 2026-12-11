import {
  buildSandboxDocument,
  evaluateChallengeChecks,
  sanitizeHtmlSnippet,
} from './sandboxPreview';

describe('Sandbox preview & challenge evaluator', () => {
  it('strips script tags and inline event handlers', () => {
    const dirty = '<div onclick="alert(1)">Hi</div><script>alert(2)</script>';
    const clean = sanitizeHtmlSnippet(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).toContain('<div>Hi</div>');
  });

  it('builds a complete document for fragments and injects styles into full documents', () => {
    const frag = buildSandboxDocument('<p>Hi</p>', 'p { color: red; }', false);
    expect(frag).toContain('<!doctype html>');
    expect(frag).toContain('p { color: red; }');

    const full = buildSandboxDocument(
      '<!DOCTYPE html><html><head><title>Test</title></head><body><h1>A</h1></body></html>',
      'h1 { color: blue; }',
      true
    );
    expect(full).toContain('<title>Test</title>');
    expect(full).toContain('h1 { color: blue; }');
  });

  it('evaluates doctype, comment, selector, attribute, and computed style checks', () => {
    const rawHtml = '<!DOCTYPE html><html lang="en"><body><!-- note --><div class="box">A</div></body></html>';
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const fakeWin = {
      getComputedStyle: () =>
        ({
          getPropertyValue: (prop: string) =>
            prop === 'display' ? 'flex' : prop === 'align-self' ? 'flow-end' : '',
        }) as CSSStyleDeclaration,
    } as unknown as Window;

    const results = evaluateChallengeChecks(
      rawHtml,
      doc,
      fakeWin,
      [
        { id: 'c1', label: 'Doctype', type: 'doctype' },
        { id: 'c2', label: 'Comment', type: 'comment' },
        { id: 'c3', label: 'Lang', type: 'attribute', selector: 'html', attr: 'lang', equals: 'en' },
        { id: 'c4', label: 'Box', type: 'selector', selector: 'div.box' },
        { id: 'c5', label: 'Flex', type: 'computed', selector: 'div.box', property: 'display', equals: 'flex' },
        { id: 'c6', label: 'AlignSelf', type: 'computed', selector: 'div.box', property: 'align-self', equals: 'flex-end' },
        { id: 'c7', label: 'CssRegex', type: 'cssText', pattern: '@media\\s*\\(' },
        { id: 'c8', label: 'Text', type: 'textContains', selector: 'div.box', text: 'A' },
      ],
      '@media (max-width: 600px) { .box { color: red; } }'
    );

    expect(results.every((r) => r.passed)).toBe(true);
  });
});
