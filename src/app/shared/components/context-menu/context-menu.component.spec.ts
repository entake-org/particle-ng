import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ContextMenuComponent } from './context-menu.component';

describe('ContextMenuComponent', () => {
  let component: ContextMenuComponent;
  let fixture: ComponentFixture<ContextMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [ContextMenuComponent]
})
    .compileComponents();

    fixture = TestBed.createComponent(ContextMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('scales dimensions for mobile and delegates menu actions', () => {
    fixture.componentRef.setInput('width', '200');
    fixture.componentRef.setInput('height', '100');
    fixture.componentRef.setInput('scaleForMobile', 1.5);
    fixture.detectChanges();
    expect(component.mobileWidth).toBe('300');
    expect(component.mobileHeight).toBe('150');

    fixture.componentRef.setInput('height', 'auto');
    fixture.detectChanges();
    expect(component.mobileHeight).toBe('auto');

    const popover = {toggle: vi.fn(), close: vi.fn()};
    component.popover = popover as any;
    const event = {stopImmediatePropagation: vi.fn()} as any;
    const selected: string[] = [];
    component.selected.subscribe(value => selected.push(value));

    component.toggle(event);
    expect(popover.toggle).toHaveBeenCalledWith(event);
    component.handleSelection(event, 'edit');
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
    expect(selected).toEqual(['edit']);
    expect(popover.close).toHaveBeenCalled();
    component.close();
    expect(popover.close).toHaveBeenCalledTimes(2);
  });
});
