import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { IconSelectComponent } from './icon-select.component';
import { IconsService } from '../../services/icons.service';

describe('IconSelectComponent', () => {
  it('filters and paginates icons through the service', () => {
    const icons = [
      {prefix: 'fas', name: 'fa-star'},
      {prefix: 'far', name: 'fa-heart'}
    ];
    const service = {getIcons: vi.fn(() => icons)};
    const fixture = TestBed.configureTestingModule({
      imports: [IconSelectComponent],
      providers: [{provide: IconsService, useValue: service}]
    }).createComponent(IconSelectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    let totalPages = 0;
    let paginatedIcons: any;
    component.totalPages$.subscribe(value => totalPages = value);
    component.paginatedIcons$.subscribe(value => paginatedIcons = value);

    component.handleFilterSelect({style: 'solid', type: 'fontawesome'});
    expect(service.getIcons).toHaveBeenLastCalledWith('fontawesome', 'solid', '');
    expect(totalPages).toBe(1);
    expect(paginatedIcons).toEqual(icons);

    component._searchText.next('  star ');
    component._searchInputEnterKeyup.next();
    expect(component._searchClick.value).toBe('  star ');
    expect(component._activePage.value).toBe(0);
  });

  it('confirms icon selections, clears search, and respects disabled state', () => {
    const service = {getIcons: vi.fn(() => [])};
    const fixture = TestBed.configureTestingModule({
      imports: [IconSelectComponent],
      providers: [{provide: IconsService, useValue: service}]
    }).createComponent(IconSelectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const selected = vi.fn();
    const opened = vi.fn();
    const closed = vi.fn();
    component.selected.subscribe(selected);
    component.opened.subscribe(opened);
    component.closed.subscribe(closed);
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    component.value = 'fas fa-user';
    component.openDialog();
    expect(component.showDialog).toBeTruthy();
    expect(opened).toHaveBeenCalled();
    component.handleIconSelect({prefix: 'fas', name: 'fa-star'});
    component.handleIconSelectConfirm();
    expect(component.value).toBe('fas fa-star');
    expect(onChange).toHaveBeenCalledWith('fas fa-star');
    expect(selected).toHaveBeenCalledWith({value: 'fas fa-star'});
    expect(component.showDialog).toBeNull();
    expect(closed).toHaveBeenCalled();

    component._searchText.next('heart');
    component._searchClick.next('heart');
    component._activePage.next(2);
    component.clearSearch();
    expect(component._searchText.value).toBe('');
    expect(component._searchClick.value).toBe('');
    expect(component._activePage.value).toBe(0);

    component.setDisabledState(true);
    component.showDialog = null;
    component.openDialog();
    expect(component.showDialog).toBeNull();
  });
});