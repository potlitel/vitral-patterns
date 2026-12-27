import { FIXTURES_PLACEHOLDER } from './fixtures-placeholder';

describe('FIXTURES_PLACEHOLDER', () => {
  it('expone el placeholder público de fixtures', () => {
    expect(FIXTURES_PLACEHOLDER).toContain('@vitral/fixtures');
  });
});
