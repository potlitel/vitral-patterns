import { TestBed } from '@angular/core/testing';

import { HomePage } from './home-page';

describe('HomePage', () => {
  it('muestra los placeholders de patterns y fixtures', async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('@vitral/patterns');
    expect(text).toContain('@vitral/fixtures');
  });
});
