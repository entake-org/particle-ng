import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckboxComponent } from './checkbox.component';

function readValue(component: CheckboxComponent): string | boolean {
  return component.value;
}

describe('CheckboxComponent', () => {
  let component: CheckboxComponent;
  let fixture: ComponentFixture<CheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [CheckboxComponent]
})
    .compileComponents();

    fixture = TestBed.createComponent(CheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('converts string and boolean values and reports control changes', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    component.value = 'Y';
    expect(component.value).toBe('Y');
    expect(component._value).toBe(true);
    component.value = 'no';
    expect(component.value).toBe('N');
    expect(component._value).toBe(false);

    component.click();
    expect(component.value).toBe('Y');
    expect(onChange).toHaveBeenLastCalledWith('Y');

    component.value = true;
    expect(component.value).toBe(true);
    component.click();
    expect(component.value).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith(false);

    component.writeValue('Y');
    expect(readValue(component)).toBe('Y');
  });

  it('coerces disabled values and accepts custom labels and size', () => {
    component.disabled = 'false' as any;
    expect(component.disabled).toBe(false);
    component.disabled = 'yes' as any;
    expect(component.disabled).toBe(true);
    component.setDisabledState?.(false);
    expect(component.disabled).toBe(false);
    fixture.componentRef.setInput('size', 42);
    fixture.componentRef.setInput('text', {check: 'Accept', uncheck: 'Decline'});
    fixture.detectChanges();
    expect(component.size()).toBe(42);
    expect(component.text()).toEqual({check: 'Accept', uncheck: 'Decline'});
  });
});
