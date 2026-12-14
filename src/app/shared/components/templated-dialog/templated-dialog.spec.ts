import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TemplatedDialog } from './templated-dialog';

describe('TemplatedDialog', () => {
  let component: TemplatedDialog<unknown>;
  let fixture: ComponentFixture<TemplatedDialog<unknown>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplatedDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplatedDialog);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tracks cloned data and asks for confirmation only after changes', () => {
    fixture.detectChanges();
    const confirmationOpen = vi.spyOn(component.confirmationDialog, 'open');
    const closed = vi.fn();
    component.closed.subscribe(closed);
    const original = {nested: {value: 'unchanged'}};
    component.data = original;
    component.open();
    expect(component.data).toEqual(original);

    fixture.componentRef.setInput('checkUnsavedChanges', true);
    fixture.componentRef.setInput('text', {
      unsavedChanges: 'Unsaved edits',
      continue: 'Continue',
      close: 'Close',
      maximize: 'Maximize'
    });
    fixture.detectChanges();
    component.checkClose();
    expect(closed).toHaveBeenCalledOnce();
    expect(component.dialogOpen).toBeNull();

    (component.data as any).nested.value = 'changed';
    component.open();
    component.checkClose();
    expect(confirmationOpen).toHaveBeenCalledWith(null, 'Unsaved edits');
    expect(component.dialogOpen).toEqual({});
    component.close();
    expect(closed).toHaveBeenCalledTimes(2);
  });
});
