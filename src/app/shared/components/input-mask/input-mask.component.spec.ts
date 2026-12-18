import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InputMaskComponent } from './input-mask.component';

describe('InputMaskComponent', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  const createInputMask = () => {
    const fixture = TestBed.createComponent(InputMaskComponent);
    const component = fixture.componentInstance;
    component.mask = '99-99';
    fixture.detectChanges();
    return {fixture, component, input: fixture.nativeElement.querySelector('input') as HTMLInputElement};
  };

  it('formats values, extracts the unmasked value, and tracks completion', () => {
    const {component, input} = createInputMask();
    component.writeValue('1234');

    expect(input.value).toBe('12-34');
    expect(component.getUnmaskedValue()).toBe('1234');
    expect(component.isCompleted()).toBe(true);

    component.writeValue('12');
    expect(component.isCompleted()).toBe(false);
    expect(component.getPlaceholder(0)).toBe('_');
    expect(component.seekNext(0)).toBe(1);
    expect(component.seekPrev(4)).toBe(3);
  });

  it('supports control callbacks, disabled input, and input completion events', () => {
    const {component, input} = createInputMask();
    const onChange = vi.fn();
    const onTouched = vi.fn();
    const completed = vi.fn();
    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);
    component.onComplete.subscribe(completed);
    component.unmask = true;
    component.writeValue('1234');

    component.updateModel({target: {value: '12-34'}});
    expect(onChange).toHaveBeenCalledWith('1234');
    component.setDisabledState(true);
    expect(component.disabled).toBe(true);
    component.setDisabledState(false);
    expect(component.disabled).toBe(false);
    component.focus();
    expect(document.activeElement).toBe(input);
    component.onInputBlur(new Event('blur'));
    expect(onTouched).toHaveBeenCalled();
    expect(component.filled).toBe(true);
    expect(completed).not.toHaveBeenCalled();
  });

  it('handles focused key events, readonly mode, blur state, and input strategy selection', () => {
    vi.useFakeTimers();
    const {component, input} = createInputMask();
    Object.defineProperty(input, 'offsetParent', {configurable: true, value: document.body});
    const focused = vi.fn();
    const blurred = vi.fn();
    const inputEvents = vi.fn();
    component.onFocus.subscribe(focused);
    component.onBlur.subscribe(blurred);
    component.onInput.subscribe(inputEvents);

    component.writeValue('1234');
    input.focus();
    expect(component.focused).toBe(true);
    expect(focused).toHaveBeenCalled();
    vi.advanceTimersByTime(10);

    const escape = new KeyboardEvent('keydown', {key: 'Escape', cancelable: true});
    Object.defineProperty(escape, 'which', {value: 27});
    input.value = 'invalid';
    component.onKeyDown(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(input.value).toBe(component.focusText);

    const enter = new KeyboardEvent('keydown', {key: 'Enter', cancelable: true});
    Object.defineProperty(enter, 'which', {value: 13});
    component.onKeyDown(enter);
    expect(component.focused).toBe(false);
    expect(blurred).toHaveBeenCalled();

    component.readonly = true;
    const readonlyKey = new KeyboardEvent('keydown', {key: 'Backspace', cancelable: true});
    Object.defineProperty(readonlyKey, 'which', {value: 8});
    component.onKeyDown(readonlyKey);
    component.handleInputChange(new Event('input'));
    expect(readonlyKey.defaultPrevented).toBe(false);

    const androidHandler = vi.spyOn(component, 'handleAndroidInput').mockImplementation(() => undefined);
    const standardHandler = vi.spyOn(component, 'handleInputChange').mockImplementation(() => undefined);
    component.androidChrome = true;
    component.onInputChange(new Event('input'));
    expect(androidHandler).toHaveBeenCalled();
    component.androidChrome = false;
    component.onInputChange(new Event('input'));
    expect(standardHandler).toHaveBeenCalled();
    expect(inputEvents).toHaveBeenCalledTimes(2);
  });

  it('moves caret across mask literals, clears invalid values, and emits completed input', () => {
    vi.useFakeTimers();
    const {component, input} = createInputMask();
    Object.defineProperty(input, 'offsetParent', {configurable: true, value: document.body});
    input.focus();
    component.writeValue('1234');
    input.setSelectionRange(2, 2);

    const backspace = new KeyboardEvent('keydown', {key: 'Backspace', cancelable: true});
    Object.defineProperty(backspace, 'which', {value: 8});
    component.onKeyDown(backspace);
    expect(backspace.defaultPrevented).toBe(true);

    component.autoClear = false;
    component.defaultBuffer = 'different-default';
    input.value = 'bad';
    component.checkVal();
    expect(input.value).toBe(component.buffer.join(''));
    component.autoClear = true;
    input.value = 'bad';
    component.checkVal();
    expect(input.value).toBe('');

    const complete = vi.fn();
    component.onComplete.subscribe(complete);
    component.writeValue('1234');
    component.handleInputChange({target: input} as any);
    vi.runAllTimers();
    expect(component.isCompleted()).toBe(true);
    expect(complete).toHaveBeenCalled();
  });

  it('filters keypresses, handles Android edits, and preserves caret boundaries', () => {
    vi.useFakeTimers();
    const {component, input} = createInputMask();
    Object.defineProperty(input, 'offsetParent', {configurable: true, value: document.body});
    input.focus();
    component.writeValue('');
    input.setSelectionRange(0, 0);

    const valid = new KeyboardEvent('keypress', {key: '1', cancelable: true});
    Object.defineProperty(valid, 'which', {value: 49});
    component.onKeyPress(valid);
    expect(valid.defaultPrevented).toBe(true);
    expect(input.value).toContain('1');

    const invalid = new KeyboardEvent('keypress', {key: 'a', cancelable: true});
    Object.defineProperty(invalid, 'which', {value: 97});
    component.onKeyPress(invalid);
    expect(invalid.defaultPrevented).toBe(true);

    const control = new KeyboardEvent('keypress', {key: 'v', ctrlKey: true, cancelable: true});
    Object.defineProperty(control, 'which', {value: 118});
    component.onKeyPress(control);
    expect(control.defaultPrevented).toBe(false);

    const right = new KeyboardEvent('keydown', {key: 'ArrowRight', cancelable: true});
    input.setSelectionRange(input.value.length, input.value.length);
    component.onKeyDown(right);
    expect(right.defaultPrevented).toBe(true);

    component.onClick();
    component.oldVal = '12-34';
    input.value = '12-3';
    input.setSelectionRange(3, 3);
    component.handleAndroidInput({target: input} as any);
    vi.advanceTimersByTime(0);
    expect(component.oldVal).toBe('12-34');

    component.oldVal = '1';
    input.value = '12';
    input.setSelectionRange(2, 2);
    component.handleAndroidInput({target: input} as any);
    vi.advanceTimersByTime(0);

    input.blur();
    expect(component.caret()).toBeUndefined();
  });

  it('handles iPhone delete, Android caret scheduling, and modified keypresses', () => {
    vi.useFakeTimers();
    const {component, input} = createInputMask();
    Object.defineProperty(input, 'offsetParent', {configurable: true, value: document.body});
    input.focus();
    component.writeValue('1234');
    input.setSelectionRange(2, 2);

    vi.stubGlobal('navigator', {userAgent: 'iPhone'});
    const iphoneDelete = new KeyboardEvent('keydown', {key: 'Unidentified', cancelable: true});
    Object.defineProperty(iphoneDelete, 'which', {value: 127});
    component.onKeyDown(iphoneDelete);
    expect(iphoneDelete.defaultPrevented).toBe(true);

    vi.stubGlobal('navigator', {userAgent: 'Android'});
    component.writeValue('123');
    (component as any).caret = vi.fn().mockReturnValue({begin: 4, end: 4});
    const setTimeout = vi.spyOn(globalThis, 'setTimeout');
    const lastDigit = new KeyboardEvent('keypress', {key: '4', cancelable: true});
    Object.defineProperty(lastDigit, 'which', {value: 52});
    component.onKeyPress(lastDigit);
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 0);
    vi.runOnlyPendingTimers();

    const modified = new KeyboardEvent('keypress', {key: 'a', altKey: true, cancelable: true});
    Object.defineProperty(modified, 'which', {value: 97});
    component.onKeyPress(modified);
    expect(modified.defaultPrevented).toBe(false);
  });
});