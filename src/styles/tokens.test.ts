import './tokens.css';

describe('Design tokens (tokens.css)', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
  });

  it('applies light theme warm paper & ink variables on :root', () => {
    const styles = getComputedStyle(document.documentElement);
    expect(styles.getPropertyValue('--bg').trim()).toBe('#f3f0e9');
    expect(styles.getPropertyValue('--surface').trim()).toBe('#fbfaf6');
    expect(styles.getPropertyValue('--ink').trim()).toBe('#1f1d1a');
    expect(styles.getPropertyValue('--accent').trim()).toBe('#e8714f');
    expect(styles.getPropertyValue('--b').trim()).toBe('#2e9387');
    expect(styles.getPropertyValue('--code-bg').trim()).toBe('#24221f');
  });

  it('switches variables when data-theme="dark" is set', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const styles = getComputedStyle(document.documentElement);
    expect(styles.getPropertyValue('--bg').trim()).toBe('#141311');
    expect(styles.getPropertyValue('--surface').trim()).toBe('#1c1b18');
    expect(styles.getPropertyValue('--ink').trim()).toBe('#f1ede5');
    expect(styles.getPropertyValue('--code-bg').trim()).toBe('#0f0e0d');
  });
});
