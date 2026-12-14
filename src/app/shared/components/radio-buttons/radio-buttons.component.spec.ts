import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RadioButtonsComponent } from './radio-buttons.component';

describe('RadioButtonsComponent', () => {
  let component: RadioButtonsComponent;
  let fixture: ComponentFixture<RadioButtonsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioButtonsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates and disables the selected value through its form-control API', () => {
    fixture.componentRef.setInput('options', [
      {label: 'First', value: 'first'},
      {label: 'Second', value: 'second'}
    ]);
    fixture.componentRef.setInput('colorClass', 'custom_color');
    fixture.detectChanges();
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    component.writeValue('first');
    expect(component.value()).toBe('first');
    expect(onChange).not.toHaveBeenCalled();

    component.handleInput('second');
    expect(component.value()).toBe('second');
    expect(onChange).toHaveBeenCalledWith('second');
    expect(component.options()).toEqual([
      {label: 'First', value: 'first'},
      {label: 'Second', value: 'second'}
    ]);

    component.setDisabledState?.(true);
    expect(component.disabled()).toBe(true);
    component.setDisabledState?.(false);
    expect(component.disabled()).toBe(false);
  });
});
