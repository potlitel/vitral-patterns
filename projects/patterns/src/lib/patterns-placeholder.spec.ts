import { PATTERNS_PLACEHOLDER } from './patterns-placeholder';

describe('PATTERNS_PLACEHOLDER', () => {
  it('expone el placeholder público de la librería', () => {
    expect(PATTERNS_PLACEHOLDER).toContain('@vitral/patterns');
  });
});
