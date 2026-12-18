import { describe, expect, it } from 'vitest';
import { AccordionComponent } from './accordion.component';

describe('AccordionComponent', () => {
  const createAccordion = (items: Array<{open: boolean; disabled: boolean}>, heights: number[]) => {
    const component = new AccordionComponent();
    const panels = heights.map(scrollHeight => ({
      nativeElement: {style: {} as CSSStyleDeclaration, scrollHeight, ariaHidden: ''}
    }));

    component.items = {length: items.length, get: (index: number) => items[index]} as any;
    component.contentDivs = {length: panels.length, get: (index: number) => panels[index]} as any;

    return {component, panels};
  };

  it('initializes only enabled open items when multiple expansion is disabled', () => {
    const {component, panels} = createAccordion([
      {open: true, disabled: false},
      {open: true, disabled: true},
      {open: true, disabled: false}
    ], [40, 50, 60]);

    component.ngAfterContentInit();
    component.ngAfterViewInit();

    expect(component.expanded).toEqual(new Set([0]));
    expect(panels.map(panel => panel.nativeElement.style.maxHeight)).toEqual(['40px', '0', '0']);
    expect(panels.map(panel => panel.nativeElement.ariaHidden)).toEqual(['false', 'true', 'true']);
  });

  it('expands, switches, and collapses panels while updating accessibility state', () => {
    const {component, panels} = createAccordion([], [80, 120]);
    component.toggleState(0);
    expect(panels[0].nativeElement.style.maxHeight).toBe('80px');
    expect(panels[0].nativeElement.ariaHidden).toBe('false');

    component.toggleState(1);
    expect(component.expanded).toEqual(new Set([1]));
    expect(panels[0].nativeElement.style.maxHeight).toBe('0');
    expect(panels[1].nativeElement.style.maxHeight).toBe('120px');

    component.toggleState(1);
    expect(component.expanded.size).toBe(0);
    expect(panels[1].nativeElement.ariaHidden).toBe('true');
  });

  it('keeps other panels open when multiple expansion is enabled', () => {
    const {component, panels} = createAccordion([], [20, 30]);
    component.multiple = true;

    component.toggleState(0);
    component.toggleState(1);

    expect(component.expanded).toEqual(new Set([0, 1]));
    expect(panels.map(panel => panel.nativeElement.ariaHidden)).toEqual(['false', 'false']);
  });
});