import { describe, it, expect } from 'vitest';
import { splitLines } from '../lib/textUtils';

describe('splitLines', () => {
  it('splits on a literal two-character "\\n" (the reported bug case)', () => {
    expect(splitLines('Building intelligent systems quietly.\\nHyderabad, India \u2192 Global reach.'))
      .toEqual(['Building intelligent systems quietly.', 'Hyderabad, India \u2192 Global reach.']);
  });

  it('splits on a real newline character', () => {
    expect(splitLines('Line one.\nLine two.')).toEqual(['Line one.', 'Line two.']);
  });

  it('handles multiple line breaks', () => {
    expect(splitLines('a\\nb\nc')).toEqual(['a', 'b', 'c']);
  });

  it('returns the whole string unchanged when there is no line break', () => {
    expect(splitLines('just one line, no breaks')).toEqual(['just one line, no breaks']);
  });

  it('does not split on a single backslash with no following n', () => {
    expect(splitLines('C:\\Users\\HP')).toEqual(['C:\\Users\\HP']);
  });
});