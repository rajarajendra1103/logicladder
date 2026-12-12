import { fireEvent, render, screen, within } from '@testing-library/react';
import { CURRICULUM_CHAPTERS } from './data/curriculum';
import { buildProgressSnapshot } from './state/progressFile';
import { App } from './App';

describe('LogicLadder Landing Page, Workspace, Profile & Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('opens Landing Page with features, how dashboard works, 2 starter lessons only, and Made @2026 footer', () => {
    render(<App />);
    const main = screen.getByRole('main', { name: 'LogicLadder home' });
    expect(main).toBeInTheDocument();
    expect(screen.getAllByAltText('𝓛ogic𝓛ader').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { name: 'Website Features' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /How Your Dashboard/i })).toBeInTheDocument();
    expect(screen.getByText(/Made @2026/i)).toBeInTheDocument();

    // Only 2 lesson preview cards on the landing page + Sample Certificate preview
    const starterSection = screen.getByRole('region', { name: 'Starter lessons preview' });
    expect(within(starterSection).getAllByRole('button').filter((b) => !b.textContent?.includes('Browse All'))).toHaveLength(2);
    expect(screen.getByRole('article', { name: 'Sample certificate preview' })).toBeInTheDocument();
    expect(screen.getByText('SAMPLE PREVIEW')).toBeInTheDocument();

    // No Cheatsheet tab in navigation, and no duplicate Dashboard button aside search bar
    const desktopNav = screen.getByRole('navigation', { name: 'Lesson tabs' });
    expect(within(desktopNav).queryByRole('button', { name: 'Cheatsheet' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Open progress dashboard/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start Learning/i }));
    expect(screen.getByText('STEP 1 / 2')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Start with <!DOCTYPE html> and <html>/i })).toBeInTheDocument();
  });

  it('switches across Learn, Practice (with interactive exercises), and Challenge tabs', () => {
    render(<App />);
    const desktopNav = screen.getByRole('navigation', { name: 'Lesson tabs' });

    fireEvent.click(within(desktopNav).getByRole('button', { name: 'Learn' }));
    expect(screen.getByText(/In short:/i)).toBeInTheDocument();

    fireEvent.click(within(desktopNav).getByRole('button', { name: 'Practice' }));
    expect(screen.getByText(/How to practice:/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Practice HTML editor')).toBeInTheDocument();
    expect(screen.getByLabelText('Practice exercises')).toBeInTheDocument();

    const firstEx = within(screen.getByLabelText('Practice exercises')).getAllByRole('checkbox')[0];
    fireEvent.click(firstEx);
    expect(screen.getByText('1/3 tried')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '375px' }));
    expect(screen.getByRole('button', { name: '375px' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(desktopNav).getByRole('button', { name: 'Challenge' }));
    expect(screen.getByText(/What to edit:/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Write a valid page from scratch/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hint' }));
    expect(screen.getByRole('note')).toHaveTextContent('<!DOCTYPE html>');

    fireEvent.click(screen.getByRole('button', { name: 'Show solution' }));
    expect((screen.getByLabelText('Challenge HTML editor') as HTMLTextAreaElement).value).toContain(
      '<!DOCTYPE html>'
    );
  });

  it('navigates steps and switches light/dark themes', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Learning/i }));

    fireEvent.click(screen.getByRole('button', { name: /Next: Split into <head>/i }));
    expect(screen.getByText('STEP 2 / 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Switch to dark theme/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('opens Search Modal with Ctrl K and jumps to Box sizing', () => {
    render(<App />);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput = screen.getByPlaceholderText(/Search HTML tags, box-sizing, flex, grid/i);
    fireEvent.change(searchInput, { target: { value: 'border-box' } });
    fireEvent.click(screen.getByRole('button', { name: /Box sizing/i }));

    expect(screen.getByRole('heading', { name: /Watch out: content-box overflows a 260px panel/i })).toBeInTheDocument();
  });

  it('opens Course Drawer with [ shortcut and highlights cross-panel provenance', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Learning/i }));

    fireEvent.keyDown(window, { key: '[' });
    expect(screen.getByRole('dialog', { name: 'Course curriculum' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Spanning' }));

    expect(screen.getByRole('heading', { name: /Span across multiple columns and rows/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Column grid line numbers')).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Grid overlay options' })).toBeInTheDocument();
    expect(screen.getAllByText(/1fr/i).length).toBeGreaterThanOrEqual(1);

    const leadPreview = screen.getByText('Lead Story').closest('[data-interactive="true"]');
    expect(leadPreview).not.toBeNull();
    fireEvent.mouseEnter(leadPreview!);
    expect(leadPreview).toHaveClass('is-prov-match');
  });

  it('renders interactive Gradient Angle Compass + Draggable Stops without duplicate Engine swatch', () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput = screen.getByPlaceholderText(/Search HTML tags, box-sizing, flex, grid/i);
    fireEvent.change(searchInput, { target: { value: 'linear' } });
    fireEvent.click(screen.getByRole('button', { name: /Linear 14\. Gradients/i }));

    expect(screen.getByText('Angle: 135deg')).toBeInTheDocument();
    expect(screen.getByText(/Drag color stops along gradient bar/i)).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Gradient angle' })).toHaveValue('135');
  });

  it('renders Webpage structure wireframe, real <table> in Tables lesson, and real <img> in Images lesson inside RENDERED UI', () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const search0 = screen.getByPlaceholderText(/Search HTML tags, box-sizing, flex, grid/i);
    fireEvent.change(search0, { target: { value: 'Webpage structure' } });
    fireEvent.click(screen.getByRole('button', { name: /Webpage structure/i }));
    expect(document.querySelector('.browser-viewport .mb-webpage')).not.toBeNull();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput = screen.getByPlaceholderText(/Search HTML tags, box-sizing, flex, grid/i);
    fireEvent.change(searchInput, { target: { value: 'Tables & colgroup' } });
    fireEvent.click(screen.getByRole('button', { name: /Tables & colgroup/i }));

    expect(document.querySelector('.browser-viewport table.mb-table')).not.toBeNull();
    expect(document.querySelector('.browser-viewport table.mb-table thead')).not.toBeNull();
    expect(document.querySelector('.browser-viewport table.mb-table tfoot')).not.toBeNull();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput2 = screen.getByPlaceholderText(/Search HTML tags, box-sizing, flex, grid/i);
    fireEvent.change(searchInput2, { target: { value: 'Images & image maps' } });
    fireEvent.click(screen.getByRole('button', { name: /Images & image maps/i }));

    const renderedImg = document.querySelector('.browser-viewport img.mb-img') as HTMLImageElement | null;
    expect(renderedImg).not.toBeNull();
    expect(renderedImg?.getAttribute('src')).toBe('/assets/images/mountain-hero.svg');
  });

  it('locks certificate until 100% completion, rejects forged JSON files, and unlocks only for authentic full progress', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Open Dashboard/i }));

    expect(screen.getByRole('main', { name: 'Progress dashboard' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Gender'), { target: { value: 'female' } });
    expect(screen.getByText("Alex's Learning Progress")).toBeInTheDocument();

    // Certificate starts locked
    const certBtn = screen.getByRole('button', { name: /Certificate Locked/i });
    expect(certBtn).toBeDisabled();

    const fileInput = screen.getByLabelText('Upload progress JSON file') as HTMLInputElement;

    // 1. Hand-crafted / forged file without valid LogicLadder seal is rejected
    const forgedPayload = JSON.stringify({
      app: 'LogicLadder',
      version: 1,
      updatedAt: '2026-12-11T10:00:00.000Z',
      theme: 'light',
      activeLessonId: 'html-01-skeleton',
      stepIndex: 0,
      completedLessonIds: ['html-01-skeleton', 'html-02-containers'],
      completedChallengeIds: ['html-01-skeleton'],
      recentLessons: [],
    });
    const forgedFile = new File([forgedPayload], 'fake.json', { type: 'application/json' });
    Object.defineProperty(forgedFile, 'text', { value: async () => forgedPayload });
    fireEvent.change(fileInput, { target: { files: [forgedFile] } });
    expect(await screen.findByText(/Security check failed/i)).toBeInTheDocument();

    // 2. Authentic signed partial file updates counts cleanly, certificate stays locked
    const partialSnap = buildProgressSnapshot({
      theme: 'light',
      activeLessonId: 'html-01-skeleton',
      stepIndex: 0,
      completedLessonIds: ['html-01-skeleton', 'html-02-containers'],
      completedChallengeIds: ['html-01-skeleton'],
      recentLessons: [{ lessonId: 'html-01-skeleton', stepIndex: 0 }],
    });
    const partialPayload = JSON.stringify(partialSnap);
    const partialFile = new File([partialPayload], 'logicladder-progress.json', {
      type: 'application/json',
    });
    Object.defineProperty(partialFile, 'text', { value: async () => partialPayload });
    fireEvent.change(fileInput, { target: { files: [partialFile] } });

    expect(await screen.findByText(/2 lessons & 1 challenges updated!/i)).toBeInTheDocument();
    expect(screen.getByText('2 / 86')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Certificate Locked/i })).toBeDisabled();

    // 3. Authentic signed 100% file (86/86 lessons & challenges) unlocks Official Certificate
    const allIds = CURRICULUM_CHAPTERS.flatMap((c) => c.lessons.map((l) => l.id));
    const fullSnap = buildProgressSnapshot({
      theme: 'light',
      activeLessonId: 'html-01-skeleton',
      stepIndex: 0,
      completedLessonIds: allIds,
      completedChallengeIds: allIds,
      recentLessons: [],
    });
    const fullPayload = JSON.stringify(fullSnap);
    const fullFile = new File([fullPayload], 'full.json', { type: 'application/json' });
    Object.defineProperty(fullFile, 'text', { value: async () => fullPayload });
    fireEvent.change(fileInput, { target: { files: [fullFile] } });

    expect(await screen.findByText(/86 lessons & 86 challenges updated!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Print Certificate' })).toBeEnabled();
    expect(screen.getByText('OFFICIAL CERTIFICATE')).toBeInTheDocument();
  });

  it('supports bookmarking lessons and saving study notes inside Learn', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Learning/i }));

    fireEvent.click(screen.getByRole('button', { name: /Bookmark lesson/i }));
    expect(screen.getByRole('button', { name: /Remove bookmark/i })).toHaveTextContent('★ Saved');

    fireEvent.click(screen.getByRole('button', { name: /Add Study Note/i }));
    fireEvent.change(screen.getByLabelText('Lesson study note'), {
      target: { value: 'Remember DOCTYPE first!' },
    });
    expect(screen.getByText(/My Study Note \(saved\)/i)).toBeInTheDocument();
  });
});
