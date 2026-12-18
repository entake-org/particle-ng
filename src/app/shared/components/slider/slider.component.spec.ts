import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SliderComponent } from './slider.component';

describe('SliderComponent', () => {
  it('clamps input values and notifies the form control only when the value changes', () => {
    const fixture = TestBed.createComponent(SliderComponent);
    const component = fixture.componentInstance;
    component.min = 10;
    component.max = 50;
    fixture.detectChanges();
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    component.handleInput(80);
    expect(component.value).toBe(50);
    expect(onChange).toHaveBeenLastCalledWith(50);

    component.handleInput(Number.NaN);
    expect(component.value).toBe(10);
    expect(onChange).toHaveBeenLastCalledWith(10);

    component.handleInput(10);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('initializes the value, computes fill width, and honors disabled state', () => {
    const fixture = TestBed.createComponent(SliderComponent);
    const component = fixture.componentInstance;
    component.min = 0;
    component.max = 200;
    component.value = 100;
    fixture.detectChanges();

    expect(component.sliderWidth).toBe(50);
    component.writeValue(150);
    expect(component.sliderWidth).toBe(75);

    component.setDisabledState?.(true);
    const currentValue = component.value;
    component.handleInput(20);
    expect(component.value).toBe(currentValue);

    component.inputClassList = '';
    expect(component._inputClassList).toBe('access input sm');

    const event = new Event('paste', {cancelable: true});
    component.preventPaste(event as ClipboardEvent);
    expect(event.defaultPrevented).toBe(true);
  });
});