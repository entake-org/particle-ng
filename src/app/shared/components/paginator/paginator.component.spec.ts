import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { PaginatorComponent } from './paginator.component';

describe('PaginatorComponent', () => {
  const createPaginator = () => {
    const fixture = TestBed.createComponent(PaginatorComponent);
    const component = fixture.componentInstance;
    fixture.componentRef.setInput('totalLength', 25);
    fixture.componentRef.setInput('pageSizeOptions', [5, 10, 25]);
    component.pageSize = 10;
    fixture.detectChanges();
    return {fixture, component};
  };

  it('calculates page ranges and emits navigation changes', () => {
    const {component} = createPaginator();
    const onPaginate = vi.fn();
    component.paginate.subscribe(onPaginate);

    expect(component.getNumberOfPages()).toBe(3);
    expect(component.getStartingValueForPage(1)).toBe(11);
    expect(component.getEndingValueForPage(2)).toBe(25);
    expect(component.hasPage(-1)).toBe(false);
    expect(component.hasPage(2)).toBe(true);
    expect(component.hasPage(3)).toBe(false);

    component.goToPage(1);
    expect(component.activePage).toBe(1);
    expect(onPaginate).toHaveBeenCalledWith({activePage: 1, pageSize: 10, totalLength: 25});
  });

  it('supports quiet page selection, first and last navigation, and jump input validation', () => {
    const {component} = createPaginator();
    const onPaginate = vi.fn();
    component.paginate.subscribe(onPaginate);

    component.setActivePage(1);
    expect(component.activePage).toBe(1);
    expect(onPaginate).not.toHaveBeenCalled();

    component.goToLast();
    expect(component.activePage).toBe(2);
    component.goToFirst();
    expect(component.activePage).toBe(0);

    component.pageJumpInput = 'not a number';
    component.jumpPage();
    expect(component.pageJumpInput).toBe('');

    component.pageJumpInput = '99';
    component.jumpPage();
    expect(component.activePage).toBe(2);

    component.pageJumpInput = '0';
    component.jumpPage();
    expect(component.activePage).toBe(0);
  });
});