import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SlideoverComponent } from './slideover.component';

describe('SlideoverComponent', () => {
  it('opens and closes as a modal, emits state changes, and restores focus', () => {
    const fixture = TestBed.createComponent(SlideoverComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const opened = vi.fn();
    const closed = vi.fn();
    component.opened.subscribe(opened);
    component.closed.subscribe(closed);

    component.open();
    expect(component.slideoverOpen).toBe(true);
    expect(document.body.classList.contains('scroll_none')).toBe(true);
    expect(opened).toHaveBeenCalled();

    const escape = {stopPropagation: vi.fn()} as any;
    component.onEscape(escape);
    expect(component.slideoverOpen).toBe(false);
    expect(document.body.classList.contains('scroll_none')).toBe(false);
    expect(closed).toHaveBeenCalled();
    expect(escape.stopPropagation).toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('normalizes invalid positions, respects non-modal mode, and calculates breakpoints', () => {
    const fixture = TestBed.createComponent(SlideoverComponent);
    fixture.componentRef.setInput('position', 'invalid');
    fixture.componentRef.setInput('modal', false);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.position()).toBe('right');
    component.open();
    expect(component.slideoverOpen).toBe(true);
    expect(document.body.classList.contains('scroll_none')).toBe(false);

    (component as any)._determineBreakpointExceeded(500);
    expect(component.breakpointExceeded).toBe(true);
    (component as any)._determineBreakpointExceeded(900);
    expect(component.breakpointExceeded).toBe(false);
    component.toggle();
    expect(component.slideoverOpen).toBe(false);
  });
});