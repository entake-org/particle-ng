import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AutoCompleteInput } from './auto-complete-input';

describe('AutoCompleteInput', () => {
  let component: AutoCompleteInput;
  let fixture: ComponentFixture<AutoCompleteInput>;

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AutoCompleteInput]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutoCompleteInput);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debounces searches and emits an empty query when reset', () => {
    vi.useFakeTimers();
    const values: string[] = [];
    component.searchString.subscribe(value => values.push(value));
    component.search$.subscribe();

    (component as any).searchText = 'particle';
    component.doSearch();
    vi.advanceTimersByTime(349);
    expect(values).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(values).toEqual(['particle']);

    component.resetSearchText();
    vi.advanceTimersByTime(350);
    expect(values).toEqual(['particle', '']);
  });

  it('manages popover toggles, keyboard focus, escape, and focus restoration', () => {
    vi.useFakeTimers();
    let open = false;
    const popover = {
      isOpen: vi.fn(() => open),
      toggle: vi.fn(() => open = !open),
      close: vi.fn(() => open = false),
      focusOnFirstElement: vi.fn(),
      focusOnNextElement: vi.fn(),
      focusOnPreviousElement: vi.fn()
    };
    const input = document.createElement('input');
    document.body.appendChild(input);
    component.popover = popover as any;
    component.inputField = {nativeElement: input} as any;

    component.openPopover();
    component.openPopover();
    expect(popover.toggle).toHaveBeenCalledOnce();
    component.onArrowUpDown();
    expect(popover.focusOnFirstElement).toHaveBeenCalledOnce();
    component.tabNext();
    component.tabPrevious();
    expect(popover.focusOnNextElement).toHaveBeenCalledOnce();
    expect(popover.focusOnPreviousElement).toHaveBeenCalledOnce();

    component.closePopover(true);
    component.handlePopoverClose();
    expect(document.activeElement).not.toBe(input);
    component.closePopover(false);
    component.handlePopoverClose();
    expect(document.activeElement).toBe(input);

    component.openPopover();
    const event = {stopImmediatePropagation: vi.fn()} as any;
    component.onEscapeKeyUp(event);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
    vi.advanceTimersByTime(0);
    expect(popover.close).toHaveBeenCalledOnce();
    input.remove();
  });
});
