import { EventEmitter, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DialogComponent } from '../components/dialog/dialog.component';
import { DialogService } from './dialog.service';

describe('DialogService', () => {
  const createDialog = (allowClose: boolean) => ({
    allowClose: () => allowClose,
    close: vi.fn(),
    closeAttempt: new EventEmitter<void>()
  }) as unknown as DialogComponent;

  it('tracks stacked dialogs, handles escape, and restores focus', () => {
    const service = TestBed.inject(DialogService);
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const first = createDialog(true);
    const second = createDialog(false);
    const closeAttempt = vi.fn();
    second.closeAttempt.subscribe(closeAttempt);

    service.registerDialog(first);
    service.registerDialog(first);
    service.registerDialog(second);
    expect(service.dialogs).toEqual([first, second]);
    expect(document.body.classList.contains('scroll_none')).toBe(true);

    const blockedEscape = new KeyboardEvent('keydown', {key: 'Escape', cancelable: true, bubbles: true});
    (service as any).escapeListener(blockedEscape);
    expect(second.close).not.toHaveBeenCalled();
    expect(closeAttempt).toHaveBeenCalled();
    expect(blockedEscape.defaultPrevented).toBe(false);

    service.unregisterDialog(first);
    expect(document.body.classList.contains('scroll_none')).toBe(true);
    service.unregisterDialog(second);
    expect(document.body.classList.contains('scroll_none')).toBe(false);

    service.registerDialog(first);
    const escape = new KeyboardEvent('keydown', {key: 'Esc', cancelable: true, bubbles: true});
    (service as any).escapeListener(escape);
    expect(first.close).toHaveBeenCalled();
    expect(escape.defaultPrevented).toBe(true);
    service.unregisterDialog(first);
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it('does not register dialogs outside the browser', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({providers: [{provide: PLATFORM_ID, useValue: 'server'}]});
    const service = TestBed.inject(DialogService);
    const dialog = createDialog(true);

    service.registerDialog(dialog);
    service.unregisterDialog(dialog);

    expect(service.dialogs).toEqual([]);
    TestBed.resetTestingModule();
  });
});