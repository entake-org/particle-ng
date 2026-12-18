import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DropdownComponent } from './dropdown.component';

describe('DropdownComponent', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const createDropdown = () => {
    const fixture = TestBed.createComponent(DropdownComponent);
    const component = fixture.componentInstance;
    component.options = [
      {label: 'Zero', value: 0},
      {label: 'Alpha', value: 'a', dataContext: {id: 1}},
      {label: 'Disabled', value: 'x', disabled: true},
      {groupLabel: 'Group', options: [
        {label: 'Beta', value: 'b'},
        {label: '', value: 'invalid'}
      ]}
    ] as any;
    fixture.detectChanges();
    return {fixture, component};
  };

  it('sanitizes options, maps contextual labels, and tracks the selected item', () => {
    const {component} = createDropdown();
    const optionElements = ['0', 'a', 'b'].map(value => {
      const element = document.createElement('button');
      element.setAttribute('data-value', value);
      return {nativeElement: element};
    });
    component.dropdownOptions = {length: optionElements.length, toArray: () => optionElements} as any;
    component.value = 'a';
    let dataContext: any;
    let tooltip = '';
    component.selectedDataContext$.subscribe(value => dataContext = value);
    component.tooltipData$.subscribe(value => tooltip = value as string);

    expect((component as any)._allOptions.map((option: any) => option.label)).toEqual(['Zero', 'Alpha', 'Beta']);
    expect(dataContext).toEqual({id: 1, $implicit: 'Alpha'});
    expect(tooltip).toBe('Alpha');

    component.value = 0;
    expect(component.selectionIndex).toBe(0);
    expect(tooltip).toBe('Zero');

    component.value = 'missing';
    expect(component.selectionIndex).toBeNull();
  });

  it('keeps the trigger rendered when tooltip data is zero', () => {
    const fixture = TestBed.createComponent(DropdownComponent);
    const component = fixture.componentInstance;
    component.options = [{label: 'Zero', value: 0, dataContext: {$implicit: 0}}] as any;
    component.value = 0;

    let tooltipData: unknown;
    component.tooltipData$.subscribe(value => tooltipData = value);
    fixture.detectChanges();

    expect(tooltipData).toBe(0);
    expect(fixture.nativeElement.querySelector('[role="combobox"]')).not.toBeNull();
  });

  it('updates and emits enabled selections while ignoring disabled options', () => {
    const {component} = createDropdown();
    const onChange = vi.fn();
    const changed = vi.fn();
    component.registerOnChange(onChange);
    component.changed.subscribe(changed);
    const focus = vi.fn();
    component.dropdownButton = {nativeElement: {focus}} as any;

    component.onDropdownOptionSelect('x', true);
    expect(onChange).not.toHaveBeenCalled();

    component.onDropdownOptionSelect('b', false);
    expect(component.value).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');
    expect(changed).toHaveBeenCalledWith('b');
    expect(focus).toHaveBeenCalled();

    component.onModelChangeMobile('mobile');
    expect(changed).toHaveBeenLastCalledWith('mobile');
    component.writeValue('a');
    expect(component.value).toBe('a');
  });

  it('handles open, close, resize, disabled state, and typeahead selection', () => {
    const {component} = createDropdown();
    const event = {stopPropagation: vi.fn()} as any;
    component.openDropdown(event as MouseEvent);
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.opened).toBe(true);
    component.closeDropdown();
    expect(component.opened).toBe(false);

    component.setDisabledState?.(true);
    component.openDropdown(event as MouseEvent);
    expect(component.opened).toBe(false);
    component.setDisabledState?.(false);

    const input = document.createElement('input');
    input.id = component.dropdownId;
    document.body.appendChild(input);
    input.focus();
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'B'}));
    expect(component.value).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');

    component.onWindowResize({target: {innerWidth: 600}});
    expect(component.isMobile).toBe(true);
    component.onWindowResize({target: {innerWidth: 900}});
    expect(component.isMobile).toBe(false);
    input.remove();
  });

  it('supports keyboard navigation, outside clicks, option focus, and disabled selections', () => {
    vi.useFakeTimers();
    const {component} = createDropdown();
    const optionElements = ['0', 'a', 'b'].map((value, index) => {
      const element = document.createElement('button');
      element.setAttribute('data-value', value);
      element.id = `${component.dropdownId}-option-${index}`;
      element.disabled = index === 1;
      document.body.appendChild(element);
      return {nativeElement: element};
    });
    component.dropdownOptions = {length: optionElements.length, toArray: () => optionElements} as any;
    const trigger = document.createElement('button');
    trigger.id = component.dropdownId;
    const list = document.createElement('div');
    document.body.append(trigger, list);
    component.dropdownButton = {nativeElement: trigger} as any;
    component.dropdownList = {nativeElement: list} as any;
    const input = document.createElement('input');
    input.id = component.dropdownId;
    document.body.appendChild(input);
    input.focus();
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.value = '0';

    component.opened = true;
    component.selectionIndex = 0;
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'ArrowDown'}));
    expect(component.selectionIndex).toBe(2);
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'ArrowUp'}));
    expect(component.selectionIndex).toBe(0);

    const down = new KeyboardEvent('keydown', {key: 'ArrowDown', cancelable: true});
    component.onKeyDown(down);
    expect(down.defaultPrevented).toBe(true);

    component.opened = false;
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'b'}));
    expect(component.value).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');
    vi.advanceTimersByTime(500);

    component.opened = true;
    component.onClick({target: document.body} as any);
    expect(component.opened).toBe(false);

    component.opened = true;
    const escape = {stopImmediatePropagation: vi.fn()} as any;
    component.onEscapeKeyUp(escape);
    expect(escape.stopImmediatePropagation).toHaveBeenCalled();
    expect(component.opened).toBe(false);
    expect(document.activeElement).toBe(component.dropdownButton.nativeElement);

    const focused = vi.fn();
    optionElements[0].nativeElement.focus = focused;
    component.onDropdownOptionMouseEnter(optionElements[0].nativeElement, 0);
    component.onDropdownOptionMouseMove(optionElements[0].nativeElement, 0);
    expect(focused).toHaveBeenCalledOnce();

    component.onDropdownOptionSelect('disabled', true);
    expect(component.value).toBe('b');
    component.onDropdownOptionSelect('0', false);
    expect(component.value).toBe('0');
    expect(document.activeElement).toBe(component.dropdownButton.nativeElement);
    input.remove();
    trigger.remove();
    list.remove();
    optionElements.forEach(option => option.nativeElement.remove());
  });

  it('positions and sizes its list for the viewport and delays focus until animation starts', () => {
    vi.useFakeTimers();
    const {component, fixture} = createDropdown();
    const dropdown = document.createElement('div');
    const list = document.createElement('div');
    const options = document.createElement('div');
    options.className = 'particle_dropdown_options';
    list.appendChild(options);
    const offsetParent = document.createElement('div');
    document.body.append(dropdown, offsetParent);
    offsetParent.appendChild(list);
    const dropdownRect = {top: 100, left: 750, bottom: 140, width: 100, height: 40, right: 850};
    const listRect = {top: 0, left: 0, bottom: 300, right: 200, width: 200, height: 300};
    vi.spyOn(dropdown, 'getBoundingClientRect').mockImplementation(() => dropdownRect as DOMRect);
    vi.spyOn(list, 'getBoundingClientRect').mockImplementation(() => listRect as DOMRect);
    vi.spyOn(offsetParent, 'getBoundingClientRect').mockReturnValue({
      top: 10, left: 10, bottom: 1000, right: 800, width: 790, height: 990
    } as DOMRect);
    Object.defineProperty(list, 'offsetParent', {configurable: true, value: offsetParent});
    component.dropdown = {nativeElement: dropdown} as any;
    component.dropdownList = {nativeElement: list} as any;
    component.dropdownOptions = {
      length: 1,
      toArray: () => [{nativeElement: Object.assign(document.createElement('button'), {disabled: false})}]
    } as any;
    component.value = 'a';
    component.dropdownOptions.toArray()[0].nativeElement.setAttribute('data-value', 'a');
    component.dropdownOptions.toArray()[0].nativeElement.focus = vi.fn();
    const innerWidth = window.innerWidth;
    const innerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', {configurable: true, value: 800});
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 1000});

    (component as any).resizeDropdownList();
    expect(list.style.width).toBe('200px');
    (component as any).positionDropdownList();
    expect(list.style.transformOrigin).toBe('top left');
    expect(list.style.left).toBe('640px');
    expect(options.style.maxHeight).toBe('250px');

    component.onAnimationStart();
    expect(list.style.top).toBe('-999px');

    dropdownRect.top = 250;
    dropdownRect.bottom = 280;
    listRect.height = 150;
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 400});
    (component as any).positionDropdownList();
    expect(list.style.transformOrigin).toBe('bottom left');

    dropdownRect.top = 20;
    dropdownRect.bottom = 50;
    listRect.height = 300;
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 200});
    (component as any).positionDropdownList();
    expect(list.style.transformOrigin).toBe('top left');

    fixture.componentRef.setInput('dropdownBoxMinWidth', 50);
    dropdownRect.top = 50;
    dropdownRect.left = 20;
    dropdownRect.bottom = 80;
    dropdownRect.width = 300;
    dropdownRect.right = 320;
    listRect.height = 50;
    list.replaceChildren();
    Object.defineProperty(list, 'offsetParent', {configurable: true, value: null});
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 1000});
    (component as any).positionDropdownList();
    expect(list.style.left).toBe('20px');
    expect(list.style.width).toBe('300px');
    expect(list.style.maxHeight).toBe('');

    Object.defineProperty(window, 'innerWidth', {configurable: true, value: innerWidth});
    component.dropdownOptions = {length: 0, toArray: () => []} as any;
    component.value = null as any;
    component.onAnimationStart();
    expect(component.selectionIndex).toBeNull();

    Object.defineProperty(window, 'innerWidth', {configurable: true, value: innerWidth});
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: innerHeight});
    document.body.removeChild(dropdown);
    offsetParent.remove();
  });

  it('handles missing and disabled options during selection navigation', () => {
    const {component} = createDropdown();
    component.dropdownOptions = {length: 0, toArray: () => []} as any;
    component.value = 'missing';
    component.setSelectionIndex();
    expect(component.selectionIndex).toBeNull();
    expect((component as any).getNextOption()).toBeNull();
    expect((component as any).getPreviousOption()).toBeNull();

    const disabled = document.createElement('button');
    disabled.disabled = true;
    const enabled = document.createElement('button');
    enabled.setAttribute('data-value', 'enabled');
    component.dropdownOptions = {
      length: 2,
      toArray: () => [{nativeElement: disabled}, {nativeElement: enabled}]
    } as any;
    component.selectionIndex = null as any;
    expect((component as any).getNextOption()).toBe(enabled);
    component.selectionIndex = 0;
    expect((component as any).getPreviousOption()).toBeNull();
    component.isOpen.set(true);
    component.openDropdown({stopPropagation: vi.fn()} as any);
    expect(component.opened).toBe(false);
  });
});