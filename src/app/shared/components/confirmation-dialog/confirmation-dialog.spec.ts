import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ConfirmationDialog } from './confirmation-dialog';

describe('ConfirmationDialog', () => {
  let component: ConfirmationDialog;
  let fixture: ComponentFixture<ConfirmationDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmationDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmationDialog);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the default title, confirms the current item, and emits close state', () => {
    const confirmed: unknown[] = [];
    const closed: boolean[] = [];
    component.confirmed.subscribe(value => confirmed.push(value));
    component.closed.subscribe(value => closed.push(value));
    const item = {id: 42};

    component.open(item, 'Proceed?');
    expect(component.message).toBe('Proceed?');
    expect(component.title).toBe('Please Confirm');
    expect(component.isOpen).toEqual({});

    component.handleOk();
    expect(confirmed).toEqual([item]);
    expect(closed).toEqual([true, false]);
    expect(component.message).toBe('');
    expect(component.title).toBe('Please Confirm');
    expect(component.isOpen).toBeNull();

    component.open(item, 'Dismiss?', 'Custom');
    expect(component.title).toBe('Custom');
    component.close();
    expect(closed.at(-1)).toBe(false);
  });
});
