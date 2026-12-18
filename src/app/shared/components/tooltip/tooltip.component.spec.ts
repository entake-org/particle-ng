import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TooltipComponent } from './tooltip.component';

describe('TooltipComponent', () => {
  it('renders the supplied text and position class', () => {
    const fixture = TestBed.createComponent(TooltipComponent);
    fixture.componentRef.setInput('text', 'Helpful hint');
    fixture.componentRef.setInput('position', 'bottom');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Helpful hint');
    expect(fixture.nativeElement.querySelector('.particle_tooltip').classList).toContain('bottom');
  });
});