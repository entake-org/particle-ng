import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Theme } from '../models/theme.model';
import { LocalStorageService } from './local-storage.service';
import { ThemingService } from './theming.service';

describe('ThemingService', () => {
  let service: ThemingService;
  let storage: {getObject: ReturnType<typeof vi.fn>; putObject: ReturnType<typeof vi.fn>};
  let appendedFontLinks = 0;

  const createTheme = (overrides: Partial<Theme> = {}): Theme => ({
    themeId: 'default-theme',
    isDefault: true,
    name: 'Default',
    layoutColors: {
      menuColor: '222222',
      headerColor: '333333',
      footerColor: '444444',
      bodyColor: '000000',
      contentColor: 'ffffff'
    },
    layoutVariables: {disableGlobalHeaderFooter: false, headerHeight: '60px', footerHeight: '40px'},
    stylingVariables: {
      inputTextSize: '1rem',
      inputLabelSize: '0.8rem',
      inputHeight: '2rem',
      inputBgColor: 'ffffff',
      inputPadding: '4px',
      borderColor: 'cccccc',
      borderSize: '1px',
      borderRadius: '4px',
      tooltipBackgroundColor: '#222222',
      tooltipTextSize: '12px',
      tooltipBorderSize: '1px',
      tooltipBorderColor: '#ffffff',
      tooltipCaretSize: '5px'
    },
    colorPalette: {
      bgRed: 'ff0000',
      bgOrange: 'ff8800',
      bgYellow: 'ffff00',
      bgGreen: '00ff00',
      bgBlue: '0000ff',
      bgPurple: '8800ff',
      bgBrown: '884422',
      bgGrey: '888888',
      extension: [
        {className: 'text-only', textColor: '112233'},
        {className: 'background-only', color: '223344'},
        {className: 'combined', color: '334455', textColor: 'ffffff'}
      ]
    },
    buttonColorPalette: {
      okButtonColor: '00aa00',
      cancelButtonColor: 'aa0000',
      deleteButtonColor: 'aa0000',
      saveButtonColor: '00aa00',
      nextButtonColor: '0000aa',
      previousButtonColor: '0000aa',
      openButtonColor: '0000aa',
      closeButtonColor: '0000aa'
    },
    fonts: [
      {name: 'Open Sans', source: 'google', isDefault: true},
      {name: 'Adobe Font', id: 'abc123', source: 'adobe'}
    ],
    accessibility: {
      enabled: true,
      highlightColor: 'ffff00',
      highlightThickness: '2px',
      highlightOffset: '2px',
      hoverEnabled: true
    },
    zIndexList: ['base', 'frame', 'overlay', 'dialog', 'notification'],
    ...overrides
  });

  beforeEach(() => {
    appendedFontLinks = 0;
    const appendChild = HTMLHeadElement.prototype.appendChild;
    vi.spyOn(HTMLHeadElement.prototype, 'appendChild').mockImplementation((node: Node) => {
      if (node.nodeName === 'LINK') {
        appendedFontLinks++;
        return node;
      }
      return appendChild.call(document.head, node);
    });
    storage = {getObject: vi.fn(() => null), putObject: vi.fn()};
    TestBed.configureTestingModule({
      providers: [ThemingService, {provide: LocalStorageService, useValue: storage}]
    });
    service = TestBed.inject(ThemingService);
  });

  afterEach(() => {
    document.head.querySelectorAll('style[id$="particle-theme"]').forEach(style => style.remove());
    document.head.querySelectorAll('link[href*="fonts.googleapis.com"], link[href*="typekit.net"]').forEach(link => link.remove());
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('initializes themes, selects the default, applies colors, fonts, and z-index layers', () => {
    const theme = createTheme();
    let selected: Theme | null = null;
    let themes: Theme[] = [];
    service.selectedTheme.subscribe(value => selected = value);
    service.getThemes().subscribe(value => themes = value);

    service.appInit('particle', [theme]);

    expect(selected).toBe(theme);
    expect(themes).toEqual([theme]);
    const style = document.getElementById('particle-theme') as HTMLStyleElement;
    expect(style).not.toBeNull();
    expect(style.sheet!.cssRules.length).toBeGreaterThan(200);
    expect(appendedFontLinks).toBe(2);
    expect(service.getDefaultZIndexes()).toEqual(['base', 'frame', 'overlay', 'dialog', 'notification']);
    expect(service.getTextColor('#000000')).toBe('#FFFFFF');
    expect(service.getTextColor('#ffffff')).toBe('#444444');
    expect(service.getContrast('#777777')).toBeGreaterThan(1);
  });

  it('restores a saved theme, persists selections, and replaces prefixed styles', () => {
    const defaultTheme = createTheme();
    const alternateTheme = createTheme({themeId: 'alternate', isDefault: false, name: 'Alternate'});
    storage.getObject.mockReturnValue('alternate');
    service.appInit('particle', [defaultTheme, alternateTheme]);

    let selected: Theme | null = null;
    service.selectedTheme.subscribe(value => selected = value);
    expect(selected).toBe(alternateTheme);
    service.saveTheme(defaultTheme);
    expect(storage.putObject).toHaveBeenCalledWith('particletheme', 'default-theme');
    expect(selected).toBe(defaultTheme);

    service.changeColors(defaultTheme, 'preview');
    service.changeColors(alternateTheme, 'preview');
    expect(document.querySelectorAll('#preview-particle-theme')).toHaveLength(1);
    service.removeThemeFromHeader('preview');
    expect(document.querySelector('#preview-particle-theme')).toBeNull();
  });

  it('validates initialization and handles custom z-index lists and generated colors', () => {
    expect(() => service.appInit('', [])).toThrow('Application Name was not supplied.');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    (service as any).createZIndexes('', ['base']);
    expect(warn).toHaveBeenCalledWith('THEMING: Z Index List missing required layers, ignoring provided list.');

    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(service.getRandomColor()).toBe('#7fffff');
    service.appInit('app', [createTheme({layoutColors: {
      menuColor: 'ffffff', headerColor: 'eeeeee', footerColor: 'dddddd', bodyColor: 'ffffff', contentColor: 'cccccc'
    }})]);
    expect(document.head.querySelector('#particle-theme')).not.toBeNull();
  });

  it('handles sparse theme settings and color helper boundary cases', () => {
    const sparseTheme = {} as Theme;
    service.changeColors(sparseTheme, 'sparse');
    expect(document.getElementById('sparse-particle-theme')).not.toBeNull();

    service.changeColors(sparseTheme);
    expect(document.getElementById('particle-theme')).not.toBeNull();

    const helpers = service as any;
    expect(helpers.lightenDarkenColor('ffffff', 50)).toBe('ffffff');
    expect(helpers.lightenDarkenColor('#000000', -50)).toBe('#000000');

    const white = {r: 255, g: 255, b: 255};
    const black = {r: 0, g: 0, b: 0};
    expect(helpers.contrast(black, white)).toBeGreaterThan(1);
    expect(helpers.contrast(white, black)).toBeGreaterThan(1);

    const head = {childNodes: [
      {href: 'https://fonts.googleapis.com/css2?family=Open+Sans'},
      {href: 'https://use.typekit.net/abc123.css'}
    ]} as any;
    expect(helpers.fontExists(head, {source: 'google', name: 'Open Sans'})).toBe(true);
    expect(helpers.fontExists(head, {source: 'adobe', id: 'abc123', name: 'Adobe Font'})).toBe(true);
    expect(helpers.fontExists(head, {source: 'google', name: 'Missing Font'})).toBe(false);
  });

  it('covers omitted and partial accessibility, tooltip, and button styling options', () => {
    service.changeColors({stylingVariables: {}} as Theme, 'empty-vars');

    service.changeColors({
      layoutColors: {bodyColor: 'ffffff'},
      accessibility: {
        enabled: true,
        highlightColor: '#ff0',
        highlightThickness: '2px',
        highlightOffset: '2px',
        hoverEnabled: false
      },
      stylingVariables: {
        tooltipBackgroundColor: '#222222',
        tooltipBorderColor: '#ffffff'
      },
      buttonColorPalette: {primaryButtonColor: 'ff0000'}
    } as any, 'partial');

    expect(document.getElementById('empty-vars-particle-theme')).not.toBeNull();
    expect(document.getElementById('partial-particle-theme')).not.toBeNull();
    expect((document.getElementById('partial-particle-theme') as HTMLStyleElement).sheet!.cssRules.length)
      .toBeGreaterThan(20);
  });
});