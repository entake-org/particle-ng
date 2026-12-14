import { describe, expect, it } from 'vitest';
import { IconsService } from './icons.service';

describe('IconsService', () => {
  const service = new IconsService();

  it('returns particle and Font Awesome icons by type and style', () => {
    const particle = service.getIcons('particle', 'solid');
    const fontawesome = service.getIcons('fontawesome', 'regular');
    const brands = service.getIcons('all', 'brands');

    expect(particle.length).toBeGreaterThan(0);
    expect(particle.every(icon => icon.prefix === 'fas' && icon.name.startsWith('fa-'))).toBe(true);
    expect(fontawesome.length).toBeGreaterThan(0);
    expect(fontawesome.every(icon => icon.prefix === 'far')).toBe(true);
    expect(brands.some(icon => icon.prefix === 'fab')).toBe(true);
    expect(service.getIcons('particle', 'brands').length).toBeGreaterThan(0);
    expect(service.getIcons('fontawesome', 'solid').every(icon => icon.prefix === 'fas')).toBe(true);
  });

  it('combines icon sets and performs trimmed, case-insensitive searches', () => {
    const allIcons = service.getIcons('all', 'all');
    const matches = service.getIcons('all', 'all', '  FA-STAR  ');

    expect(allIcons.length).toBeGreaterThan(matches.length);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.every(icon => icon.name.toLowerCase().includes('fa-star'))).toBe(true);
    expect(service.getIcons('all', 'all', 'not-an-icon')).toEqual([]);
  });
});