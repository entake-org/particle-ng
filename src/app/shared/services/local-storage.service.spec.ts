import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LocalStorageService } from './local-storage.service';

describe('LocalStorageService', () => {
  it('serializes objects, stores text, and removes entries in browser storage', () => {
    localStorage.clear();
    const service = TestBed.inject(LocalStorageService);

    service.putObject('object', {answer: 42});
    service.putText('text', 'plain');
    expect(service.getObject<{answer: number}>('object')).toEqual({answer: 42});
    expect(service.getText('text')).toBe('plain');
    expect(service.getText('missing')).toBe('');

    localStorage.setItem('invalid', '{');
    expect(service.getObject('invalid')).toBeNull();
    service.remove('object');
    expect(service.getObject('object')).toBeNull();
    localStorage.clear();
  });

  it('uses an in-memory implementation on the server', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({providers: [{provide: PLATFORM_ID, useValue: 'server'}]});
    const service = TestBed.inject(LocalStorageService);

    service.putObject('object', {answer: 7});
    service.putText('text', 'server');
    expect(service.getObject<{answer: number}>('object')).toEqual({answer: 7});
    expect(service.getText('text')).toBe('server');
    service.remove('object');
    expect(service.getObject('object')).toBeNull();
    TestBed.resetTestingModule();
  });
});