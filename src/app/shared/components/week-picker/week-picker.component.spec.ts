import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { WeekPickerComponent } from './week-picker.component';

describe('WeekPickerComponent', () => {
  const createWeekPicker = () => {
    const fixture = TestBed.createComponent(WeekPickerComponent);
    const component = fixture.componentInstance;
    component.dateRange = {start: new Date(2025, 0, 1), end: new Date(2026, 11, 31)};
    fixture.componentRef.setInput('closeOnSelect', false);
    fixture.detectChanges();
    return {fixture, component};
  };

  it('accepts whole weeks and rejects partial or cross-week ranges', () => {
    const {component} = createWeekPicker();
    const week = {start: new Date(2025, 0, 5), end: new Date(2025, 0, 11)};
    component.value = week;
    expect(component.value).toEqual(week);
    expect(() => component.value = {start: new Date(2025, 0, 5), end: new Date(2025, 0, 12)})
      .toThrow('Start and end must be part of the same week of the year');
    expect(() => component.value = {start: new Date(2025, 0, 6), end: new Date(2025, 0, 11)})
      .toThrow('Start must be the beginning of its week and end must be the end of its week');
  });

  it('selects weeks and emits valid form updates', () => {
    const {component} = createWeekPicker();
    component._selectedYear.next(2025);
    const onChange = vi.fn();
    const selected = vi.fn();
    component.registerOnChange(onChange);
    component.weekSelected.subscribe(selected);

    component.onWeekSelect(2, false);
    expect(selected).not.toHaveBeenCalled();
    component.onWeekSelect(3, true);
    expect(component.value.start.getDay()).toBe(0);
    expect(component.value.end.getDay()).toBe(6);
    expect(selected).toHaveBeenCalledWith(component.value);
    expect(onChange).toHaveBeenCalledWith(component.value);

    const nextStart = component.value.start.getTime();
    component.selectNextWeek();
    expect(component.value.start.getTime()).toBeGreaterThan(nextStart);
    component.selectLastWeek();
    expect(component.value.start.getTime()).toBe(nextStart);

    component.setDisabledState(true);
    const before = component.value;
    component.selectNextWeek();
    expect(component.value).toBe(before);
  });

  it('validates ranges and reports whether a neighboring week can be selected', () => {
    const {component} = createWeekPicker();
    expect(() => component.dateRange = null as any).toThrow('Start date must be less than end date');
    component.dateRange = {start: new Date(2025, 0, 1), end: new Date(2025, 11, 31)};
    component.value = {start: new Date(2025, 0, 5), end: new Date(2025, 0, 11)};
    component._selectedYear.next(2025);
    let canNext = false;
    let canPrevious = false;
    component.canSelectNextWeek$.subscribe(value => canNext = value);
    component.canSelectLastWeek$.subscribe(value => canPrevious = value);
    expect(canNext).toBe(true);
    expect(canPrevious).toBe(false);
  });

  it('updates the displayed month across week boundaries and resets an empty value', () => {
    const {component} = createWeekPicker();
    component.value = {start: new Date(2025, 5, 29), end: new Date(2025, 6, 5, 23, 59, 59, 999)};
    component._selectedYear.next(2025);

    component.selectNextWeek();
    expect(component.value.start.getMonth()).toBe(6);
    expect(component._selectedMonth.getValue()).toBe(6);

    component.value = {start: new Date(2025, 7, 31), end: new Date(2025, 8, 6, 23, 59, 59, 999)};
    component.selectLastWeek();
    expect(component.value.start.getMonth()).toBe(7);
    expect(component._selectedMonth.getValue()).toBe(7);

    component.value = null as any;
    expect(component.value).toBeNull();
    expect(component._selectedYear.getValue()).toBe(component.currentDate.year);
  });

  it('opens with default bounds, handles unselectable weeks, and selects the current week', () => {
    const {component} = createWeekPicker();
    const toggle = vi.fn();
    component.calendarPopover = {toggle, close: vi.fn()} as any;
    component._validSelectionInterval.next(null as any);
    component.openCalendar(new Event('click'));
    expect(component._validSelectionInterval.getValue()).not.toBeNull();
    expect(toggle).toHaveBeenCalled();

    component.onWeekSelect(2, false);
    expect(component.value).toBeNull();

    component.selectCurrentWeek();
    expect(component.value.start.getDay()).toBe(0);
    expect(component.value.end.getDay()).toBe(6);

    component.setDisabledState(true);
    const currentValue = component.value;
    component.openCalendar(new Event('click'));
    expect(toggle).toHaveBeenCalledTimes(1);
    component.selectCurrentWeek();
    expect(component.value).toBe(currentValue);
  });

  it('generates month rows and handles a selectable previous week', () => {
    const {component} = createWeekPicker();
    let rows: any[] = [];
    component.fullMonth$.subscribe(value => rows = value);
    expect(rows).toHaveLength(6);
    expect(rows.every(row => row.dates.length === 7)).toBe(true);

    component.dateRange = {start: new Date(2024, 11, 1), end: new Date(2025, 11, 31)};
    component.value = {start: new Date(2025, 0, 5), end: new Date(2025, 0, 11, 23, 59, 59, 999)};
    component._selectedYear.next(2025);
    let canPrevious = false;
    component.canSelectLastWeek$.subscribe(value => canPrevious = value);
    expect(canPrevious).toBe(true);

    component.dateRange = {start: new Date(2025, 0, 1), end: undefined};
    let years: number[] = [];
    component.validYearRange$.subscribe(value => years = value);
    expect(years[0]).toBe(2025);
    expect(years.at(-1)).toBe(new Date().getFullYear() + 50);
  });
});