import { CURRICULUM_CHAPTERS, sortChaptersForMenu } from './curriculum';
import type { ChapterDefinition } from './types';

describe('Curriculum integrity & updated beginner ordering', () => {
  it('includes all 20 chapters with HTML first, Flexbox below Colours & Typography, and CSS Grid below Responsive Design', () => {
    expect(CURRICULUM_CHAPTERS).toHaveLength(20);
    expect(CURRICULUM_CHAPTERS.map((c) => c.number)).toEqual([
      '01',
      '05',
      '06',
      '07',
      '08',
      '19',
      '02',
      '09',
      '10',
      '03',
      '11',
      '12',
      '04',
      '16',
      '14',
      '15',
      '13',
      '17',
      '20',
      '18',
    ]);
  });

  it('orders chapters consistently via sortChaptersForMenu', () => {
    const stub = (num: string): ChapterDefinition => ({
      id: `ch-${num}`,
      number: num,
      title: `Chapter ${num}`,
      description: '',
      lessons: [],
    });
    const sorted = sortChaptersForMenu([stub('04'), stub('03'), stub('10'), stub('12'), stub('01')]);
    expect(sorted.map((c) => c.number)).toEqual(['01', '10', '03', '12', '04']);
  });

  it('ensures every lesson across all 20 chapters (85 lessons) includes Learn steps, Practice exercises, and Challenge', () => {
    const lessonIds = new Set<string>();
    const stepIds = new Set<string>();
    let totalLessons = 0;

    for (const chapter of CURRICULUM_CHAPTERS) {
      expect(chapter.lessons.length).toBeGreaterThanOrEqual(3);
      for (const lesson of chapter.lessons) {
        totalLessons += 1;
        expect(lessonIds.has(lesson.id)).toBe(false);
        lessonIds.add(lesson.id);
        expect(lesson.steps.length).toBeGreaterThanOrEqual(1);
        expect(lesson.practice.starterHtml.length).toBeGreaterThan(0);
        expect(lesson.practice.exercises?.length ?? 0).toBeGreaterThanOrEqual(3);
        expect(lesson.challenge.checks.length).toBeGreaterThanOrEqual(2);
        expect(lesson.challenge.solutionHtml.length).toBeGreaterThan(0);

        for (const step of lesson.steps) {
          expect(stepIds.has(step.id)).toBe(false);
          stepIds.add(step.id);
          expect(step.title.trim().length).toBeGreaterThan(0);
          expect(step.narrative.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
    expect(totalLessons).toBe(85);
  });
});
