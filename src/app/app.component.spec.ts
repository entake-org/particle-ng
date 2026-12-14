import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { ThemingService } from './shared/services/theming.service';

describe('AppComponent', () => {
  const themingService = {appInit: vi.fn()};

  beforeEach(async () => {
    themingService.appInit.mockClear();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [{provide: ThemingService, useValue: themingService}]
    })
      .overrideComponent(AppComponent, {set: {template: ''}})
      .compileComponents();
  });

  it('initializes the theming service with the app themes', () => {
    const fixture = TestBed.createComponent(AppComponent);

    fixture.detectChanges();

    expect(themingService.appInit).toHaveBeenCalledWith('particle_ng', fixture.componentInstance.themes);
    expect(fixture.componentInstance.themes.map(theme => theme.name)).toEqual(['Default', 'Other']);
  });
});
