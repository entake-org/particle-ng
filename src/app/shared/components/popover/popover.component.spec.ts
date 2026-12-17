import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { PopoverComponent } from './popover.component';

describe('PopoverComponent', () => {
  it('normalizes dimensions and responds to keyboard and animation events', () => {
    const fixture = TestBed.createComponent(PopoverComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.width = '';
    component.height = '240';
    expect(component.width).toBe('auto');
    expect(component.height).toBe('240px');

    const arrowDown = vi.fn();
    const arrowUp = vi.fn();
    const closed = vi.fn();
    component.arrowDown.subscribe(arrowDown);
    component.arrowUp.subscribe(arrowUp);
    component.closed.subscribe(closed);
    component.visible = true;
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'ArrowDown'}));
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'ArrowUp'}));
    expect(arrowDown).toHaveBeenCalled();
    expect(arrowUp).toHaveBeenCalled();

    const escape = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true});
    const stop = vi.spyOn(escape, 'stopPropagation');
    component.onKeyDown(escape);
    expect(component.visible).toBe(false);
    expect(stop).toHaveBeenCalled();
    component.onAnimationDone();
    expect(component.render).toBe(false);
    expect(closed).toHaveBeenCalled();
  });

  it('positions above a target, clamps to the viewport, and cycles focus', () => {
    const fixture = TestBed.createComponent(PopoverComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const target = document.createElement('button');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 100, top: 200, bottom: 220, width: 80, right: 180, height: 20,
      x: 100, y: 200, toJSON: () => ({})
    } as DOMRect);
    const container = document.createElement('div');
    Object.defineProperty(container, 'offsetHeight', {configurable: true, value: 100});
    Object.defineProperty(container, 'offsetWidth', {value: 120});
    (component as any).target = target;
    component.container = {nativeElement: container} as any;

    (component as any).positionPopover();
    expect(container.style.transformOrigin).toBe('bottom left');
    expect(container.style.top).toBe('95px');
    expect(container.style.left).toBe('100px');
    expect(component.isPositioned()).toBe(true);

    const first = document.createElement('button');
    const second = document.createElement('button');
    document.body.append(first, second);
    (component as any)._elements = [first, second];
    component.focusOnFirstElement();
    expect(document.activeElement).toBe(first);
    component.focusOnNextElement();
    expect(document.activeElement).toBe(second);
    component.focusOnNextElement();
    expect(document.activeElement).toBe(first);
    component.focusOnPreviousElement();
    expect(document.activeElement).toBe(second);
    first.remove();
    second.remove();
  });

  it('opens from an event and closes when an outside click occurs', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(PopoverComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const target = document.createElement('button');
      const event = {currentTarget: target, stopImmediatePropagation: vi.fn()} as any;
      component.toggle(event);
      expect(component.visible).toBe(true);
      expect(component.render).toBe(true);
      expect(event.stopImmediatePropagation).toHaveBeenCalled();

      const inside = document.createElement('div');
      component.container = {nativeElement: inside} as any;
      component.onClick({
        pageX: 20,
        pageY: 20,
        composedPath: () => []
      } as any);
      expect(component.visible).toBe(false);
      vi.advanceTimersByTime(300);
      expect(component.render).toBe(false);
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
    }
  });

  it('positions before opening and stays positioned until the closing transition ends', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(PopoverComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      const container = component.container.nativeElement;
      Object.defineProperty(container, 'offsetHeight', {
        configurable: true,
        get: () => container.parentElement?.style.display === 'none' ? 0 : 100
      });
      Object.defineProperty(container, 'offsetWidth', {
        configurable: true,
        get: () => container.parentElement?.style.display === 'none' ? 0 : 120
      });
      const target = document.createElement('button');
      vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
        left: 100, top: 200, bottom: 220, width: 80, right: 180, height: 20,
        x: 100, y: 200, toJSON: () => ({})
      } as DOMRect);
      const event = {currentTarget: target, stopImmediatePropagation: vi.fn()} as any;

      component.toggle(event);
      vi.advanceTimersByTime(0);
      expect(component.isPositioned()).toBe(true);
      expect(component.isOpen()).toBe(false);
      expect(container.style.top).toBe('95px');

      vi.advanceTimersByTime(40);
      expect(component.isOpen()).toBe(true);

      component.close();
      expect(component.isOpen()).toBe(false);
      expect(component.isPositioned()).toBe(true);
      component.onTransitionEnd({
        target: component.container.nativeElement,
        propertyName: 'opacity'
      } as unknown as TransitionEvent);
      expect(component.render).toBe(false);
      expect(component.isPositioned()).toBe(false);
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
    }
  });

  it('ignores clicks that are not outside the active popover', () => {
    const fixture = TestBed.createComponent(PopoverComponent);
    const component = fixture.componentInstance;
    const container = document.createElement('div');
    component.container = {nativeElement: container} as any;
    component.visible = true;

    const composedPath = vi.fn(() => []);
    component.onClick({pageX: 0, pageY: 20, composedPath} as any);
    expect(composedPath).not.toHaveBeenCalled();

    component.onClick({pageX: 20, pageY: 20, composedPath: () => [container]} as any);
    expect(component.visible).toBe(true);

    const closeOverride = {getAttribute: (name: string) => name === 'data-dialog-close-override' ? 'true' : null};
    component.onClick({pageX: 20, pageY: 20, composedPath: () => [closeOverride]} as any);
    expect(component.visible).toBe(true);

    component.onClick({pageX: 20, pageY: 20, composedPath: () => []} as any);
    expect(component.visible).toBe(false);
  });

  it('supports target overrides and positions below or within a constrained viewport', () => {
    const fixture = TestBed.createComponent(PopoverComponent);
    const component = fixture.componentInstance;
    fixture.componentRef.setInput('targetOverride', document.createElement('button'));
    fixture.componentRef.setInput('openDirection', 'below');
    fixture.componentRef.setInput('alignment', 'center');
    fixture.detectChanges();

    component.toggle();
    expect(component.visible).toBe(true);
    component.toggle();
    expect(component.visible).toBe(false);

    const target = document.createElement('button');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 1000, top: 10, bottom: 20, width: 80, right: 1080, height: 10,
      x: 1000, y: 10, toJSON: () => ({})
    } as DOMRect);
    const container = document.createElement('div');
    Object.defineProperty(container, 'offsetHeight', {configurable: true, value: 100});
    Object.defineProperty(container, 'offsetWidth', {value: 120});
    (component as any).target = target;
    component.container = {nativeElement: container} as any;

    (component as any).positionPopover();
    expect(container.style.transformOrigin).toBe('top left');
    expect(container.style.top).toBe('25px');
    expect(parseFloat(container.style.left)).toBeLessThan(window.innerWidth);

    fixture.componentRef.setInput('openDirection', 'above');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: -20, top: 10, bottom: window.innerHeight - 10, width: 40, right: 20, height: 10,
      x: -20, y: 10, toJSON: () => ({})
    } as DOMRect);
    (component as any).positionPopover();
    expect(container.style.top).toBe(`${(window.innerHeight - 100) / 2}px`);
    expect(container.style.left).toBe('0px');

    Object.defineProperty(container, 'offsetHeight', {configurable: true, value: window.innerHeight + 1});
    (component as any).positionPopover();
    expect(container.style.top).toBe('0px');
  });

  it('handles hidden keyboard events, missing targets, and focusable element discovery', () => {
    const fixture = TestBed.createComponent(PopoverComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const path = vi.fn(() => []);
    component.onClick({pageX: 10, pageY: 10, composedPath: path} as any);
    expect(path).not.toHaveBeenCalled();
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'Escape'}));
    expect(component.visible).toBe(false);

    component.toggle();
    expect(component.visible).toBe(false);
    const target = document.createElement('button');
    const event = {currentTarget: null, target, stopImmediatePropagation: vi.fn()} as any;
    component.toggle(event);
    expect(component.visible).toBe(true);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();

    const parent = document.createElement('div');
    parent.tabIndex = 0;
    const button = document.createElement('button');
    const skipped = document.createElement('button');
    skipped.tabIndex = -1;
    parent.append(button, skipped);
    expect((component as any).getFocusableElements(parent)).toEqual([button, parent]);
    expect((component as any).getFocusableElements(button)).toEqual([button]);

    component.container = {nativeElement: parent} as any;
    const position = vi.spyOn(component as any, 'positionPopover');
    component.visible = true;
    component.onWindowResize();
    expect(position).toHaveBeenCalledOnce();
    component.visible = false;
    component.onWindowResize();
    expect(position).toHaveBeenCalledOnce();

    component.visible = true;
    component.onKeyDown(new KeyboardEvent('keydown', {key: 'Esc'}));
    expect(component.visible).toBe(false);
  });
});