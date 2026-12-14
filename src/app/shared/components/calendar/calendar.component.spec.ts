import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { CalendarComponent } from './calendar.component';

describe('CalendarComponent', () => {
  const createCalendar = () => {
    const fixture = TestBed.createComponent(CalendarComponent);
    const component = fixture.componentInstance;
    component.dateRange = {minDate: new Date(2024, 0, 1), maxDate: new Date(2026, 11, 31)};
    fixture.detectChanges();
    return {fixture, component};
  };

  it('builds a six-week month grid and a bounded year list', () => {
    const {component} = createCalendar();
    component._selectedMonth.next(0);
    component._selectedYear.next(2024);
    let month: any;
    let years: number[] = [];
    component.fullMonth$.subscribe(value => month = value);
    component.validYearRange$.subscribe(value => years = value);

    expect(month).toHaveLength(42);
    expect(month[0].date).toBe(31);
    expect(month.some((date: any) => date.month === 0 && date.date === 1 && date.selectable)).toBe(true);
    expect(years).toEqual([2024, 2025, 2026]);
  });

  it('selects and clears dates and rejects an inverted range', () => {
    const {component} = createCalendar();
    const onSelected = vi.fn();
    component.selected.subscribe(onSelected);
    const date = {day: 1, date: 15, month: 3, year: 2025, selectable: true};

    component.handleDateSelection(date);
    expect(component.selectedDate).toBe(date);
    expect(onSelected).toHaveBeenCalledWith(new Date(2025, 3, 15));

    component.clear();
    expect(component.selectedDate).toBeNull();
    expect(() => component.dateRange = {minDate: new Date(2025, 0, 1), maxDate: new Date(2024, 0, 1)})
      .toThrow('Min date must be less than max date');
  });

  it('updates from a model value and lets the user select today', () => {
    const {component} = createCalendar();
    const value = new Date(2025, 4, 20);
    component.value = value;

    expect(component.selectedDate).toMatchObject({date: 20, month: 4, year: 2025});

    const focus = vi.fn();
    component.doneButton = {nativeElement: {focus}} as any;
    const onSelected = vi.fn();
    component.selected.subscribe(onSelected);
    component.selectToday();

    expect(onSelected).toHaveBeenCalledWith(new Date(
      component.currentDate.year,
      component.currentDate.month,
      component.currentDate.date
    ));
    expect(focus).toHaveBeenCalled();
  });

  it('navigates the date grid with arrow keys and protects boundary cells', () => {
    const {component} = createCalendar();
    const buttons = Array.from({length: 21}, (_, index) => {
      const button = document.createElement('button');
      button.setAttribute('data-date', String(index + 1));
      document.body.appendChild(button);
      return {nativeElement: button};
    });
    component.calendarDates = {toArray: () => buttons} as any;

    buttons[7].nativeElement.focus();
    const left = new KeyboardEvent('keydown', {key: 'ArrowLeft', cancelable: true});
    component.onKeyDown(left);
    expect(left.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(buttons[6].nativeElement);

    const right = new KeyboardEvent('keydown', {key: 'ArrowRight', cancelable: true});
    component.onKeyDown(right);
    expect(document.activeElement).toBe(buttons[7].nativeElement);

    buttons[7].nativeElement.focus();
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'ArrowUp', cancelable: true}));
    expect(document.activeElement).toBe(buttons[0].nativeElement);
    buttons[0].nativeElement.focus();
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'ArrowDown', cancelable: true}));
    expect(document.activeElement).toBe(buttons[7].nativeElement);

    buttons[0].nativeElement.focus();
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'ArrowLeft', cancelable: true}));
    expect(document.activeElement).toBe(buttons[0].nativeElement);
    buttons.forEach(button => button.nativeElement.remove());
  });

  it('handles open-ended year bounds, invalid model values, and localized weekday labels', () => {
    const fixture = TestBed.createComponent(CalendarComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    let years: number[] = [];
    component.validYearRange$.subscribe(value => years = value);

    component.dateRange = {minDate: new Date(2025, 0, 1), maxDate: undefined as any};
    expect(years[0]).toBe(2025);
    expect(years.at(-1)).toBe(component.currentDate.year + 50);
    component.dateRange = {minDate: undefined as any, maxDate: new Date(2030, 11, 31)};
    expect(years[0]).toBe(component.currentDate.year - 100);
    expect(years.at(-1)).toBe(2030);
    expect((CalendarComponent as any).generateYearRange(2025, null, 2025)).toEqual(
      Array.from({length: 51}, (_, index) => 2025 + index)
    );
    expect((CalendarComponent as any).generateYearRange(null, 2030, 2030)[0]).toBe(1980);

    component.dateRange = {minDate: new Date(2025, 0, 1), maxDate: new Date(2025, 11, 31)};
    component.value = new Date(2024, 5, 1);
    expect(component.selectedDate).toBeNull();
    component.text = {
      sunday: 'Sun', monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
      thursday: 'Thu', friday: 'Fri', saturday: 'Sat'
    } as any;
    expect(component.weekDays).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  });
});