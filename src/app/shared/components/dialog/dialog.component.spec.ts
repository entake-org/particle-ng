import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DialogComponent } from './dialog.component';
import { DialogService } from '../../services/dialog.service';

describe('DialogComponent', () => {
  it('registers and unregisters its modal object and emits close events', () => {
    const service = {registerDialog: vi.fn(), unregisterDialog: vi.fn()};
    const fixture = TestBed.configureTestingModule({
      imports: [DialogComponent],
      providers: [{provide: DialogService, useValue: service}]
    }).createComponent(DialogComponent);
    const component = fixture.componentInstance;
    const onClosed = vi.fn();
    component.closed.subscribe(onClosed);

    component.object = {message: 'hello'};
    expect(service.registerDialog).toHaveBeenCalledWith(component);
    expect(component.object).toEqual({message: 'hello'});

    component.toggleMaximize();
    expect((component as any).isMaximized).toBe(true);
    component.close();
    expect(component.object).toBeNull();
    expect((component as any).isMaximized).toBe(false);
    expect(service.unregisterDialog).toHaveBeenCalledWith(component);
    expect(onClosed).toHaveBeenCalled();
  });

  it('unregisters when the object input is cleared and clamps oversized widths', () => {
    const service = {registerDialog: vi.fn(), unregisterDialog: vi.fn()};
    const fixture = TestBed.configureTestingModule({
      imports: [DialogComponent],
      providers: [{provide: DialogService, useValue: service}]
    }).createComponent(DialogComponent);
    const component = fixture.componentInstance;
    component.object = {};
    component.object = null;

    expect(service.unregisterDialog).toHaveBeenCalledWith(component);
    expect((component as any).calculateEffectiveWidth(600)).toBe('600px');
    expect((component as any).calculateEffectiveWidth(1200)).toBe('900px');
    fixture.componentRef.setInput('width', '80%');
    fixture.detectChanges();
    expect((component as any).calculateEffectiveWidth(600)).toBe('80%');
  });
});