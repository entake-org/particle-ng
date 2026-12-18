import { Component } from '@angular/core';
import { OverlayModule } from '@angular/cdk/overlay';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: `<button [particleTooltip]="text" [tooltipPosition]="position" [tooltipDisabled]="disabled">Hover</button>`
})
class TooltipHostComponent {
  text = 'Tooltip content';
  position: 'left' | 'right' | 'top' | 'bottom' = 'bottom';
  disabled = false;
}

describe('TooltipDirective', () => {
  it('attaches and disposes an overlay tooltip', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [TooltipHostComponent, OverlayModule]
    }).createComponent(TooltipHostComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const directive = fixture.debugElement.query(By.directive(TooltipDirective)).injector.get(TooltipDirective);
    button.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(document.querySelector('.particle_tooltip')?.textContent).toContain('Tooltip content');

    directive.hide();
    expect(document.querySelector('.particle_tooltip')).toBeNull();
    expect(document.querySelector('.particle_tooltip')).toBeNull();
    fixture.destroy();
  });

  it('does not attach while disabled or without text', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [TooltipHostComponent, OverlayModule]
    }).createComponent(TooltipHostComponent);
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(document.querySelector('.particle_tooltip')).toBeNull();

    fixture.componentInstance.disabled = false;
    fixture.componentInstance.text = '';
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').dispatchEvent(new MouseEvent('mouseenter'));
    expect(document.querySelector('.particle_tooltip')).toBeNull();
    fixture.destroy();
  });

  it('maps every preferred placement and logical fallback position', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [TooltipHostComponent, OverlayModule]
    }).createComponent(TooltipHostComponent);
    fixture.detectChanges();
    const directive = fixture.debugElement.query(By.directive(TooltipDirective)).injector.get(TooltipDirective);
    const getPositions = (directive as any).getPositions.bind(directive);
    const getLogicalPositionClass = (directive as any).getLogicalPositionClass.bind(directive);

    expect(getPositions('top')[0].originY).toBe('top');
    expect(getPositions('left')[0].originX).toBe('start');
    expect(getPositions('right')[0].originX).toBe('end');
    expect(getPositions('bottom')[0].originY).toBe('bottom');
    expect(getPositions('unknown')[0].originY).toBe('bottom');

    expect(getLogicalPositionClass({originY: 'top', overlayY: 'bottom'})).toBe('top');
    expect(getLogicalPositionClass({originY: 'bottom', overlayY: 'top'})).toBe('bottom');
    expect(getLogicalPositionClass({originX: 'start', overlayX: 'end'})).toBe('left');
    expect(getLogicalPositionClass({originX: 'end', overlayX: 'start'})).toBe('right');
    expect(getLogicalPositionClass({})).toBe('bottom');
    fixture.destroy();
  });

  it('reuses an attached overlay, updates its position, and safely hides it twice', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [TooltipHostComponent, OverlayModule]
    }).createComponent(TooltipHostComponent);
    fixture.detectChanges();
    const directive = fixture.debugElement.query(By.directive(TooltipDirective)).injector.get(TooltipDirective);

    directive.show();
    const overlayRef = (directive as any).overlayRef;
    const updatePosition = vi.spyOn(overlayRef, 'updatePositionStrategy');
    expect(overlayRef.hasAttached()).toBe(true);

    (directive as any).updatePosition();
    expect(updatePosition).toHaveBeenCalledOnce();
    directive.show();
    expect(overlayRef.hasAttached()).toBe(true);

    directive.hide();
    directive.hide();
    expect(overlayRef.hasAttached()).toBe(false);
    fixture.destroy();
  });
});