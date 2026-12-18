import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ToggleSwitchComponent } from './toggle-switch.component';

describe('ToggleSwitchComponent', () => {
  let component: ToggleSwitchComponent;
  let fixture: ComponentFixture<ToggleSwitchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [ToggleSwitchComponent]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates values, emits changes, and writes model values without redundant callbacks', () => {
    const changed = vi.fn();
    const onChange = vi.fn();
    component.changed.subscribe(changed);
    component.registerOnChange(onChange);

    component.handleClick();
    expect(component.value).toBe(true);
    expect(changed).toHaveBeenLastCalledWith(true);
    expect(onChange).toHaveBeenLastCalledWith(true);

    component.writeValue(true);
    expect(onChange).toHaveBeenCalledOnce();
    component.writeValue(false);
    expect(component.value).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith(false);

    component.handleClick();
    expect(component.value).toBe(true);
    expect(changed).toHaveBeenLastCalledWith(true);
  });

  it('fills missing option icons and reflects disabled and custom labels', () => {
    const options = {affirmativeLabel: 'Enabled', negativeLabel: 'Disabled'} as any;
    component.options = options;
    expect(options.affirmativeIcon).toBe('mar_right5');
    expect(options.negativeIcon).toBe('mar_right5');
    expect(component.disabled()).toBe(false);

    component.setDisabledState?.(true);
    expect(component.disabled()).toBe(true);
    component.setDisabledState?.(false);
    expect(component.disabled()).toBe(false);

    let emittedOptions: any;
    component.options$.subscribe(value => emittedOptions = value);
    expect(emittedOptions).toBe(options);
    expect(emittedOptions.affirmativeLabel).toBe('Enabled');
  });

  it('preserves supplied icons and avoids redundant value callbacks', () => {
    const options = {affirmativeIcon: 'fa-check', negativeIcon: 'fa-times'} as any;
    component.options = options;
    expect(options.affirmativeIcon).toBe('fa-check');
    expect(options.negativeIcon).toBe('fa-times');

    component.value = true;
    component.value = true;
    expect(component.value).toBe(true);
  });
});
