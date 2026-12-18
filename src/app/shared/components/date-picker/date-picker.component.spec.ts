import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DatePickerComponent } from './date-picker.component';

describe('DatePickerComponent', () => {
  const createDatePicker = () => {
    const fixture = TestBed.createComponent(DatePickerComponent);
    fixture.componentRef.setInput('closeOnSelect', false);
    fixture.detectChanges();
    return {fixture, component: fixture.componentInstance};
  };

  it('parses supported date formats and validates the selected date', () => {
    const {component} = createDatePicker();
    component.writeValue('2024-02-29');

    expect(component.value).toEqual(new Date(2024, 1, 29));
    expect(component.dateString).toBe('02/29/2024');
    expect(component.mobileDateString).toBe('2024-02-29');
    expect(component.validate()).toBeNull();

    component.writeValue('not a date');
    expect(component.value).toBeNull();
    expect(component.validate()).toEqual({invalid: true});
    component.writeValue('3/4/2024');
    expect(component.value).toEqual(new Date(2024, 2, 4));
  });

  it('updates the model from desktop and mobile input and clears invalid values', () => {
    const {component} = createDatePicker();
    const onChange = vi.fn();
    const onTouched = vi.fn();
    const onSelected = vi.fn();
    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);
    component.dateSelected.subscribe(onSelected);

    component.dateString = '05/06/2025';
    component.handleInput();
    expect(component.value).toEqual(new Date(2025, 4, 6));
    expect(onSelected).toHaveBeenCalledWith(new Date(2025, 4, 6));

    component.mobileDateString = '2025-06-07';
    component.handleMobileInput();
    expect(onTouched).toHaveBeenCalled();
    expect(component.value).toEqual(new Date(2025, 5, 7));

    component.mobileDateString = 'invalid';
    component.handleMobileInput();
    expect(component.value).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('rejects inverted ranges, ignores updates while disabled, and opens the calendar when enabled', () => {
    const {component} = createDatePicker();
    expect(() => component.dateRange = {minDate: new Date(2025, 0, 2), maxDate: new Date(2025, 0, 1)})
      .toThrow('Min date must be less than max date');

    component.value = new Date(2024, 0, 1);
    component.disabled = true;
    component.updateModel(new Date(2025, 0, 1));
    expect(component.value).toEqual(new Date(2024, 0, 1));

    const toggle = vi.fn();
    component.calendarPopover = {toggle, close: vi.fn()} as any;
    const event = {stopImmediatePropagation: vi.fn()} as any;
    component.openCalendar(event);
    expect(toggle).not.toHaveBeenCalled();

    component.disabled = false;
    component.openCalendar(event);
    expect(toggle).toHaveBeenCalledWith(event);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
    expect(component.showCalendar).toEqual({currentValue: component.value});
    component.handleCalendarClose();
    expect(component.showCalendar).toBeNull();
  });

  it('filters keys and tracks the mobile breakpoint', () => {
    const {component} = createDatePicker();
    component.onWindowResize({target: {innerWidth: 700}});
    expect(component.isMobile).toBe(true);
    component.onWindowResize({target: {innerWidth: 900}});
    expect(component.isMobile).toBe(false);

    const blocked = new KeyboardEvent('keydown', {key: 'x', cancelable: true});
    component.filterInput(blocked);
    expect(blocked.defaultPrevented).toBe(true);
    const allowed = new KeyboardEvent('keydown', {key: '2', cancelable: true});
    component.filterInput(allowed);
    expect(allowed.defaultPrevented).toBe(false);
  });

  it('parses short date formats and rejects values outside a configured range', () => {
    const {component} = createDatePicker();
    component.writeValue('3/04/2024');
    expect(component.value).toEqual(new Date(2024, 2, 4));
    component.writeValue('03/4/2024');
    expect(component.value).toEqual(new Date(2024, 2, 4));

    component.dateRange = {minDate: new Date(2025, 0, 1), maxDate: new Date(2025, 0, 31)};
    component.writeValue('02/01/2025');
    expect(component.value).toBeNull();
    expect(component.validate()).toEqual({invalid: true});

    component.dateRange = {minDate: null as any, maxDate: new Date(2025, 0, 31)};
    expect(component.validSelectionInterval.start.getFullYear()).toBe(new Date().getFullYear() - 100);
  });

  it('clears malformed desktop and mobile input and ignores unchanged model values', () => {
    const {component} = createDatePicker();
    const onChange = vi.fn();
    const onValidatorChange = vi.fn();
    const onSelected = vi.fn();
    component.registerOnChange(onChange);
    component.registerOnValidatorChange(onValidatorChange);
    component.dateSelected.subscribe(onSelected);

    component.dateString = '';
    component.handleInput();
    expect(component.value).toBeNull();

    component.dateString = 'not a date';
    component.handleInput();
    expect(onValidatorChange).toHaveBeenCalled();
    expect(component.mobileDateString).toBeNull();

    component.dateString = 'bad';
    component.mobileDateString = '2025-01-01';
    component.handleBlur();
    expect(component.dateString).toBeNull();
    expect(component.mobileDateString).toBeNull();

    component.mobileDateString = '';
    component.handleMobileInput();
    component.mobileDateString = '2025-01';
    component.handleMobileInput();
    component.mobileDateString = 'not-a-date';
    component.handleMobileInput();
    expect(component.value).toBeNull();

    const date = new Date(2025, 0, 5);
    component.updateModel(date);
    component.updateModel(new Date(2025, 0, 5));
    expect(component.value).toEqual(date);
    expect(onSelected).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalled();
  });

  it('supports modified keys, keyboard calendar opening, alternate model strings, and close-on-select', () => {
    const {fixture, component} = createDatePicker();
    const toggle = vi.fn();
    const close = vi.fn();
    component.calendarPopover = {toggle, close} as any;

    const modified = new KeyboardEvent('keydown', {key: 'x', ctrlKey: true, cancelable: true});
    component.filterInput(modified);
    expect(modified.defaultPrevented).toBe(false);

    vi.useFakeTimers();
    const openCalendar = vi.spyOn(component, 'openCalendar');
    component.filterInput(new KeyboardEvent('keydown', {key: 'Enter'}));
    vi.runOnlyPendingTimers();
    expect(openCalendar).toHaveBeenCalledOnce();

    component.dateString = '02/03/2025';
    component.handleBlur();
    expect(component.value).toEqual(new Date(2025, 1, 3));

    fixture.componentRef.setInput('closeOnSelect', true);
    component.updateModel('2025-06-07');
    expect(component.value).toEqual(new Date(2025, 5, 7));
    vi.advanceTimersByTime(200);
    expect(close).toHaveBeenCalledOnce();

    component.updateModel('07/08/2025');
    expect(component.value).toEqual(new Date(2025, 6, 8));

    fixture.detectChanges();
    component.openCalendar();
    expect(toggle).toHaveBeenCalledWith(undefined);
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('clears invalid input when no validator-change callback is registered', () => {
    const {component} = createDatePicker();
    component.dateString = 'invalid';

    component.handleInput();

    expect(component.value).toBeNull();
    expect(component.mobileDateString).toBeNull();
  });
});