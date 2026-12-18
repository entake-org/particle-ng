import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LoaderComponent } from './loader.component';

describe('LoaderComponent', () => {
  it('creates a gradient for three supplied colors', async () => {
    const fixture = TestBed.createComponent(LoaderComponent);

    fixture.componentInstance.colors = ['red', 'green', 'blue'];
    fixture.detectChanges();

    expect((fixture.componentInstance as any).backgroundStyle).toContain('red 33%');
    expect((fixture.componentInstance as any).backgroundStyle).toContain('green 50%');
    expect((fixture.componentInstance as any).backgroundStyle).toContain('blue 66%');
  });

  it('leaves the gradient unset for an unsupported number of colors', () => {
    const fixture = TestBed.createComponent(LoaderComponent);

    fixture.componentInstance.colors = ['red', 'blue'];

    expect((fixture.componentInstance as any).backgroundStyle).toBeUndefined();
  });
});