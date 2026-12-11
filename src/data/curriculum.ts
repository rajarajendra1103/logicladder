import ch01 from './chapters/ch01.json';
import ch02 from './chapters/ch02.json';
import ch03 from './chapters/ch03.json';
import ch04 from './chapters/ch04.json';
import ch05 from './chapters/ch05.json';
import ch06 from './chapters/ch06.json';
import ch07 from './chapters/ch07.json';
import ch08 from './chapters/ch08.json';
import ch09 from './chapters/ch09.json';
import ch10 from './chapters/ch10.json';
import ch11 from './chapters/ch11.json';
import ch12 from './chapters/ch12.json';
import ch13 from './chapters/ch13.json';
import ch14 from './chapters/ch14.json';
import ch15 from './chapters/ch15.json';
import ch16 from './chapters/ch16.json';
import ch17 from './chapters/ch17.json';
import ch18 from './chapters/ch18.json';
import ch19 from './chapters/ch19.json';
import ch20 from './chapters/ch20.json';
import type { ChapterDefinition } from './types';

/**
 * Curriculum menu ordering per LESSONS.md + user ordering updates:
 * - HTML chapters first: 01, 05, 06, 07, 08, 19 (Accessibility & Intermediate HTML)
 * - CSS chapters: 02 (Box Model), 09 (Selectors), 10 (Colours & Typography),
 *   03 (Flexbox Layout — directly below Colours & Typography),
 *   11 (Positioning), 12 (Responsive Design),
 *   04 (CSS Grid — directly below Responsive Design), 16 (Advanced Grid),
 *   14 (Gradients), 15 (Shadows & Effects), 13 (Motion), 17 (More CSS & HTML),
 *   20 (Intermediate CSS Mastery), 18 (Final Projects).
 */
export const MENU_CHAPTER_ORDER: readonly string[] = [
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
];

export function sortChaptersForMenu(chapters: ChapterDefinition[]): ChapterDefinition[] {
  const rank = new Map(MENU_CHAPTER_ORDER.map((num, idx) => [num, idx]));
  return [...chapters].sort(
    (a, b) => (rank.get(a.number) ?? 999) - (rank.get(b.number) ?? 999)
  );
}

const RAW_CHAPTERS: ChapterDefinition[] = [
  ch01 as ChapterDefinition,
  ch02 as ChapterDefinition,
  ch03 as ChapterDefinition,
  ch04 as ChapterDefinition,
  ch05 as ChapterDefinition,
  ch06 as ChapterDefinition,
  ch07 as ChapterDefinition,
  ch08 as ChapterDefinition,
  ch09 as ChapterDefinition,
  ch10 as ChapterDefinition,
  ch11 as ChapterDefinition,
  ch12 as ChapterDefinition,
  ch13 as ChapterDefinition,
  ch14 as ChapterDefinition,
  ch15 as ChapterDefinition,
  ch16 as ChapterDefinition,
  ch17 as ChapterDefinition,
  ch18 as ChapterDefinition,
  ch19 as ChapterDefinition,
  ch20 as ChapterDefinition,
];

export const CURRICULUM_CHAPTERS: ChapterDefinition[] = sortChaptersForMenu(RAW_CHAPTERS);
