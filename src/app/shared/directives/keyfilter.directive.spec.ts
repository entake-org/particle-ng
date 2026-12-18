import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { KeyfilterDirective } from './keyfilter.directive';

@Component({
  standalone: true,
  imports: [KeyfilterDirective],
  template: `<input id="filtered" [particleKeyfilter]="filter" [allowSpaces]="allowSpaces">`
})
class KeyfilterHostComponent {
  filter: 'alpha' | 'numeric' | 'alphanumeric' | 'digits' | 'url-token' = 'numeric';
  allowSpaces = false;
}

describe('KeyfilterDirective', () => {
  const createHost = () => {
    const fixture = TestBed.configureTestingModule({imports: [KeyfilterHostComponent]})
      .createComponent(KeyfilterHostComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const directive = fixture.debugElement.query(By.directive(KeyfilterDirective)).injector.get(KeyfilterDirective);
    return {fixture, input, directive};
  };

  it('allows only keys matching the selected filter and supports navigation and spaces', () => {
    const {fixture, input, directive} = createHost();
    const letter = new KeyboardEvent('keydown', {key: 'a', cancelable: true});
    input.dispatchEvent(letter);
    expect(letter.defaultPrevented).toBe(true);

    const digit = new KeyboardEvent('keydown', {key: '5', cancelable: true});
    input.dispatchEvent(digit);
    expect(digit.defaultPrevented).toBe(false);

    const navigation = new KeyboardEvent('keydown', {key: 'ArrowLeft', cancelable: true});
    input.dispatchEvent(navigation);
    expect(navigation.defaultPrevented).toBe(false);

    fixture.componentInstance.filter = 'alpha';
    fixture.componentInstance.allowSpaces = true;
    fixture.detectChanges();
    directive.filterType = 'alpha';
    const space = new KeyboardEvent('keydown', {key: ' ', cancelable: true});
    input.dispatchEvent(space);
    expect(space.defaultPrevented).toBe(false);
    const number = new KeyboardEvent('keydown', {key: '2', cancelable: true});
    input.dispatchEvent(number);
    expect(number.defaultPrevented).toBe(true);
  });

  it('validates pasted text and clears invalid numeric values on blur', () => {
    const {input, directive} = createHost();
    const invalidPaste = {
      clipboardData: {getData: () => '12a'},
      preventDefault: vi.fn()
    } as any;
    directive.onPaste(invalidPaste);
    expect(invalidPaste.preventDefault).toHaveBeenCalled();

    input.value = '12.5';
    directive.onBlur();
    expect(input.value).toBe('12.5');
    input.value = '12a';
    directive.onBlur();
    expect(input.value).toBe('');
  });
});