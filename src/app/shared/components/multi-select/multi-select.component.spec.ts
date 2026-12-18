import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MultiSelectComponent } from './multi-select.component';

describe('MultiSelectComponent', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  const createMultiSelect = () => {
    const fixture = TestBed.createComponent(MultiSelectComponent);
    const component = fixture.componentInstance;
    component.options = [
      {label: 'One', value: 1, dataContext: {code: 'one'}},
      {label: 'Two', value: 'two'},
      {label: 'Disabled', value: 'disabled', disabled: true},
      {groupLabel: 'Group', options: [{label: 'Three', value: 3}]}
    ] as any;
    fixture.detectChanges();
    return {fixture, component};
  };

  it('normalizes values and publishes selection and context maps', () => {
    const {component} = createMultiSelect();
    component.value = [1, ['two', 3], null] as any;
    let selectionCount = 0;
    let selectionMap: any;
    let dataContext: any;
    component.selectionCount$.subscribe(value => selectionCount = value);
    component.selectionValueMap$.subscribe(value => selectionMap = value);
    component.dataContextMap$.subscribe(value => dataContext = value);

    expect(component.value).toEqual([1, 'two', 3]);
    expect(selectionCount).toBe(3);
    expect(selectionMap).toEqual({'1': true, two: true, '3': true});
    expect(dataContext['1']).toEqual({code: 'one', $implicit: 'One'});
    expect(component.optionCount).toBe(4);
  });

  it('toggles enabled options, preserves disabled options, and emits form changes', () => {
    const {component} = createMultiSelect();
    const onChange = vi.fn();
    const changed = vi.fn();
    component.registerOnChange(onChange);
    component.changed.subscribe(changed);

    component.onMultiSelectOptionSelect('disabled', true);
    expect(component.value).toBeNull();
    component.onMultiSelectOptionSelect(1, false);
    expect(component.value).toEqual([1]);
    component.onMultiSelectOptionSelect('two', false);
    expect(component.value).toEqual([1, 'two']);
    component.onMultiSelectOptionSelect(1, false);
    expect(component.value).toEqual(['two']);
    expect(onChange).toHaveBeenLastCalledWith(['two']);
    expect(changed).toHaveBeenLastCalledWith(['two']);

    component.writeValue([3]);
    expect(component.value).toEqual([3]);
    component.setDisabledState?.(true);
    expect(component.disabled()).toBe(true);
  });

  it('opens and closes the list and responds to keyboard and pointer selection', () => {
    const {component} = createMultiSelect();
    const event = {stopImmediatePropagation: vi.fn()} as any;
    component.openMultiSelect(event as MouseEvent);
    expect(component.opened).toBe(true);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();

    const option = document.createElement('button');
    const focus = vi.spyOn(option, 'focus');
    component.onMultiSelectOptionMouseEnter(option, 2);
    expect(component.selectionIndex).toBe(2);
    expect(focus).toHaveBeenCalled();
    component.onMultiSelectOptionMouseMove(option, 2);
    expect(focus).toHaveBeenCalledTimes(1);

    component.closeMultiSelect();
    expect(component.opened).toBe(false);
    expect(component.selectionIndex).toBeNull();
  });

  it('handles keyboard navigation, pointer clicks, escape, and disabled options', () => {
    vi.useFakeTimers();
    const {component} = createMultiSelect();
    const options = ['1', 'disabled', 'two'].map((value, index) => {
      const element = document.createElement('button');
      element.setAttribute('data-value', value);
      element.id = `${component.multiSelectId}-option-${index}`;
      element.disabled = index === 1;
      document.body.appendChild(element);
      return {nativeElement: element};
    });
    component.multiSelectOptions = {length: options.length, toArray: () => options} as any;
    const input = document.createElement('input');
    input.id = component.multiSelectId;
    const wrapper = document.createElement('div');
    wrapper.id = component.multiSelectId;
    const button = document.createElement('button');
    const list = document.createElement('div');
    wrapper.tabIndex = 0;
    Object.defineProperty(list, 'getBoundingClientRect', {value: () => ({left: 10, right: 50, top: 20, bottom: 60})});
    document.body.append(input, wrapper, button, list);
    component.multiSelect = {nativeElement: wrapper} as any;
    component.multiSelectButton = {nativeElement: button} as any;
    component.multiSelectList = {nativeElement: list} as any;
    input.focus();

    const down = new KeyboardEvent('keydown', {key: 'ArrowDown', cancelable: true});
    component.onKeyDown(down);
    expect(down.defaultPrevented).toBe(true);
    component.opened = true;
    component.selectionIndex = 0;
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'ArrowDown'}));
    expect(component.selectionIndex).toBe(2);
    expect(document.activeElement).toBe(options[2].nativeElement);
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'ArrowUp'}));
    expect(component.selectionIndex).toBe(0);

    component.onClick({pageX: 30, pageY: 40} as any);
    expect(component.opened).toBe(true);
    component.onClick({pageX: 100, pageY: 100} as any);
    expect(component.opened).toBe(false);
    expect(document.activeElement).toBe(button);

    component.opened = true;
    const escape = {stopImmediatePropagation: vi.fn()} as any;
    component.onEscapeKeyUp(escape);
    expect(escape.stopImmediatePropagation).toHaveBeenCalled();
    expect(component.opened).toBe(false);
    expect(document.activeElement).toBe(wrapper);

    const focus = vi.fn();
    options[0].nativeElement.focus = focus;
    component.onMultiSelectOptionMouseEnter(options[0].nativeElement, 0);
    component.onMultiSelectOptionMouseMove(options[0].nativeElement, 0);
    expect(focus).toHaveBeenCalledOnce();
    component.opened = true;
    component.onKeyUp(new KeyboardEvent('keyup', {key: 'Tab'}));
    expect(component.opened).toBe(false);

    component.disabled.set(true);
    const disabledArrow = new KeyboardEvent('keydown', {key: 'ArrowDown', cancelable: true});
    component.onKeyDown(disabledArrow);
    expect(disabledArrow.defaultPrevented).toBe(false);
    component.disabled.set(false);

    const resizePosition = vi.spyOn(component as any, 'positionMultiSelectList');
    const resizeList = vi.spyOn(component as any, 'resizeMultiSelectList');
    component.opened = true;
    component.onWindowResize();
    expect(resizePosition).toHaveBeenCalledOnce();
    expect(resizeList).toHaveBeenCalledOnce();
    component.opened = false;
    input.remove();
    wrapper.remove();
    button.remove();
    list.remove();
    options.forEach(option => option.nativeElement.remove());
  });

  it('positions and sizes the list for available viewport space and opens on animation', () => {
    vi.useFakeTimers();
    const {component} = createMultiSelect();
    const wrapper = document.createElement('div');
    const list = document.createElement('div');
    const listOptions = document.createElement('div');
    listOptions.className = 'particle_multiselect_options';
    list.appendChild(listOptions);
    const wrapperRect = {left: 40, top: 100, bottom: 140, right: 180};
    const getRect = vi.spyOn(wrapper, 'getBoundingClientRect').mockImplementation(() => wrapperRect as DOMRect);
    Object.defineProperty(list, 'offsetHeight', {configurable: true, value: 200});
    component.multiSelect = {nativeElement: wrapper} as any;
    component.multiSelectList = {nativeElement: list} as any;
    component.multiSelectOptions = {length: 0, toArray: () => []} as any;
    const innerHeight = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 1000});

    (component as any).resizeMultiSelectList();
    expect(list.style.width).toBe('140px');
    (component as any).positionMultiSelectList();
    expect(list.style.transformOrigin).toBe('top left');
    expect(list.style.top).toBe('140px');
    expect(listOptions.style.maxHeight).toBe('250px');

    wrapperRect.top = 300;
    wrapperRect.bottom = 330;
    Object.defineProperty(list, 'offsetHeight', {configurable: true, value: 100});
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 400});
    (component as any).positionMultiSelectList();
    expect(list.style.transformOrigin).toBe('bottom left');
    expect(list.style.top).toBe('200px');

    wrapperRect.top = 20;
    wrapperRect.bottom = 40;
    Object.defineProperty(list, 'offsetHeight', {configurable: true, value: 150});
    Object.defineProperty(window, 'innerHeight', {configurable: true, value: 180});
    (component as any).positionMultiSelectList();
    expect(list.style.top).toBe('15px');

    Object.defineProperty(list, 'offsetHeight', {configurable: true, value: 250});
    (component as any).positionMultiSelectList();
    expect(list.style.top).toBe('0px');

    vi.spyOn(component, 'onAnimationStart').mockImplementation(() => undefined);
    component.opened = false;
    const event = {stopImmediatePropagation: vi.fn()} as any;
    component.disabled.set(true);
    component.openMultiSelect(event);
    expect(component.opened).toBe(false);
    component.disabled.set(false);
    component.openMultiSelect(event);
    vi.runAllTimers();
    expect(component.opened).toBe(true);
    expect(component.isOpen()).toBe(true);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
    component.closeMultiSelect();
    expect(component.selectionIndex).toBeNull();

    Object.defineProperty(window, 'innerHeight', {configurable: true, value: innerHeight});
    getRect.mockRestore();
    wrapper.remove();
    list.remove();
  });

  it('filters invalid options and preserves existing option context labels', () => {
    const sanitize = (MultiSelectComponent as any).sanitizeOptionInput.bind(MultiSelectComponent);
    const sanitized = sanitize([
      {groupLabel: 'Empty group', options: []},
      {groupLabel: 'Mixed', options: [
        {label: '', value: 1},
        {label: 'Missing value', value: undefined},
        {label: 'Zero', value: 0, dataContext: {$implicit: 0}}
      ]},
      {label: '', value: 'empty'},
      {label: 'Invalid value', value: undefined},
      {label: 'Existing context', value: 'existing', dataContext: {$implicit: 'value', label: 'Keep'}},
      {label: 'New context', value: 'new', dataContext: {$implicit: 'value'}},
      {unrecognized: true}
    ]);

    expect(sanitized.map((option: any) => option.label ?? option.groupLabel)).toEqual([
      'Mixed', 'Existing context', 'New context'
    ]);
    expect(sanitized[0].options[0].dataContext).toEqual({$implicit: 0, label: 'Zero'});
    expect(sanitized[1].dataContext).toEqual({$implicit: 'value', label: 'Keep'});
    expect(sanitized[2].dataContext).toEqual({$implicit: 'value', label: 'New context'});

    const addLabel = (MultiSelectComponent as any).addLabelToDataContext.bind(MultiSelectComponent);
    expect(addLabel('Label', null)).toEqual({$implicit: 'Label'});
    expect(addLabel('', {})).toEqual({});
  });
});