import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateRangePickerComponent } from './date-range-picker.component';

describe('DateRangePickerComponent', () => {
  let component: DateRangePickerComponent;
  let fixture: ComponentFixture<DateRangePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [DateRangePickerComponent]
})
    .compileComponents();

    fixture = TestBed.createComponent(DateRangePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates start and end dates, bounds the end calendar, and normalizes invalid dates', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.dateRange = {minDate: new Date(2025, 0, 1), maxDate: new Date(2025, 11, 31)};

    const start = new Date(2025, 2, 10);
    component.beginDate = start;
    expect(component.beginDate).toEqual(start);
    expect(component.endDateRange.minDate).toEqual(start);

    const end = new Date(2025, 2, 15);
    component.endDate = end;
    expect(component.endDate).toEqual(end);
    expect(onChange).toHaveBeenLastCalledWith({start, end});

    const laterStart = new Date(2025, 2, 20);
    component.beginDate = laterStart;
    expect(component.endDate).toBeNull();
    expect(component.endDateRange.minDate).toEqual(laterStart);

    component.endDate = new Date(2025, 2, 19);
    expect(component.endDate).toBeNull();
    component.updateModel(false, new Date(2025, 2, 25));
    expect(component.endDate).toEqual(new Date(2025, 2, 25));

    component.writeValue(null);
    expect(component.beginDate).toBeNull();
    expect(component.endDate).toBeNull();
    component.writeValue({start, end});
    expect(component.endDateRange.minDate).toEqual(start);
  });

  it('clears calendar selections, gates opening when disabled, and touches on close', () => {
    const beginClear = vi.fn();
    const endClear = vi.fn();
    const toggle = vi.fn();
    const onTouched = vi.fn();
    component.beginCalendar = {clear: beginClear} as any;
    component.endCalendar = {clear: endClear} as any;
    component.calendarPopover = {toggle} as any;
    component.registerOnTouched(onTouched);

    component.beginDate = new Date(2025, 4, 10);
    component.endDate = new Date(2025, 4, 15);
    component.beginDate = null as any;
    component.endDate = null as any;
    expect(beginClear).toHaveBeenCalled();
    expect(endClear).toHaveBeenCalled();

    const event = new Event('click');
    component.disabled = true;
    component.openCalendar(event);
    expect(toggle).not.toHaveBeenCalled();
    component.disabled = false;
    component.openCalendar(event);
    expect(toggle).toHaveBeenCalledWith(event);

    component.writeValue({start: new Date(2025, 5, 20), end: new Date(2025, 5, 10)});
    component.checkState();
    expect(component.beginDate).toBeNull();
    expect(component.endDate).toBeNull();
    expect(onTouched).toHaveBeenCalledOnce();

    component.setDisabledState(true);
    expect(component.disabled).toBe(true);
    component.setDisabledState(false);
    component.clear();
    expect(component.beginDate).toBeNull();
  });
});
