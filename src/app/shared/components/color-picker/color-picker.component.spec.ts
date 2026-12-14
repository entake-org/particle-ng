import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ColorPickerComponent } from './color-picker.component';

describe('ColorPickerComponent', () => {
  it('normalizes valid hex values and clears invalid values', () => {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.value = '#AbC';
    expect(component._value).toBe('aabbcc');
    component.value = '#12ABef';
    expect(component._value).toBe('12abef');
    component.value = 'invalid';
    expect(component._value).toBe('');
  });

  it('emits normalized values on blur and ignores invalid key and paste input', () => {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const onChange = vi.fn();
    const onSelected = vi.fn();
    component.registerOnChange(onChange);
    component.colorSelected.subscribe(onSelected);

    component.handleBlur('abc');
    expect(component._value).toBe('aabbcc');
    expect(onChange).toHaveBeenLastCalledWith('#aabbcc');
    expect(onSelected).toHaveBeenCalledWith('#aabbcc');

    const textInput = fixture.nativeElement.querySelector('.cp_input') as HTMLInputElement;
    textInput.value = '12ab';
    const invalidKey = new KeyboardEvent('keydown', {key: 'g', cancelable: true, bubbles: true});
    textInput.dispatchEvent(invalidKey);
    expect(invalidKey.defaultPrevented).toBe(true);

    const validKey = new KeyboardEvent('keydown', {key: 'f', cancelable: true, bubbles: true});
    textInput.dispatchEvent(validKey);
    expect(validKey.defaultPrevented).toBe(false);

    const paste = {
      preventDefault: vi.fn(),
      clipboardData: {getData: () => '#123456'}
    } as any;
    component.handlePaste(paste);
    expect(paste.preventDefault).toHaveBeenCalled();
    expect(component._value).toBe('123456');
  });

  it('does not update the model while disabled and clears the value on an empty blur', () => {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    component.setDisabledState(true);
    component.updateModel('abcdef');
    expect(onChange).not.toHaveBeenCalled();

    component.handleBlur('not-a-color');
    expect(component._value).toBe('');
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('allows navigation and selected hex edits while blocking invalid or overlong keys', () => {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const input = fixture.nativeElement.querySelector('.cp_input') as HTMLInputElement;

    input.value = '12ab';
    input.setSelectionRange(4, 4);
    const navigation = {key: 'ArrowLeft', ctrlKey: false, target: input, preventDefault: vi.fn()} as any;
    component.handleKeyDown(navigation);
    expect(navigation.preventDefault).not.toHaveBeenCalled();

    input.value = '123456';
    input.setSelectionRange(6, 6);
    const overlong = {key: 'a', ctrlKey: false, target: input, preventDefault: vi.fn()} as any;
    component.handleKeyDown(overlong);
    expect(overlong.preventDefault).toHaveBeenCalled();

    input.setSelectionRange(0, 1);
    const replacement = {key: 'a', ctrlKey: false, target: input, preventDefault: vi.fn()} as any;
    component.handleKeyDown(replacement);
    expect(replacement.preventDefault).not.toHaveBeenCalled();

    const modified = {key: 'g', ctrlKey: true, target: input, preventDefault: vi.fn()} as any;
    component.handleKeyDown(modified);
    expect(modified.preventDefault).not.toHaveBeenCalled();
  });

  it('ignores pasted data while disabled and leaves invalid pasted text unchanged', () => {
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.updateModel('123456');
    onChange.mockClear();

    const paste = (text: string) => ({
      preventDefault: vi.fn(),
      clipboardData: {getData: () => text}
    }) as any;

    component.setDisabledState(true);
    component.handlePaste(paste('#abcdef'));
    expect(onChange).not.toHaveBeenCalled();
    component.setDisabledState(false);
    component.handlePaste(paste('invalid'));
    expect(component._value).toBe('123456');
    expect(onChange).not.toHaveBeenCalled();
  });
});