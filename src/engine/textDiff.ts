import * as Diff from 'diff';
import { DiffResult } from './types';

export function compareTexts(
  textA: string,
  textB: string,
  mode: 'lines' | 'words' = 'lines'
): DiffResult[] {
  const rawDiffs =
    mode === 'lines'
      ? Diff.diffLines(textA, textB)
      : Diff.diffWords(textA, textB);

  return rawDiffs.map((part) => ({
    added: Boolean(part.added),
    removed: Boolean(part.removed),
    value: part.value,
  }));
}
