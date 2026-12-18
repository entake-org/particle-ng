import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CarouselOptions } from '../models/carousel-options.model';
import { BackgroundCarouselDirective } from './background-carousel.directive';

@Component({
  standalone: true,
  imports: [BackgroundCarouselDirective],
  template: `<div id="carousel" particleCarousel [particleCarouselOptions]="options"></div>`
})
class CarouselHostComponent {
  options: CarouselOptions = {images: [], transitionTime: 0, viewTime: 0, resetInterval: false};
}

describe('BackgroundCarouselDirective', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('applies defaults, displays images in order, and clears its interval on reset', () => {
    vi.useFakeTimers();
    const fixture = TestBed.configureTestingModule({imports: [CarouselHostComponent]})
      .createComponent(CarouselHostComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('#carousel') as HTMLDivElement;
    const directive = fixture.debugElement.query(By.directive(BackgroundCarouselDirective))
      .injector.get(BackgroundCarouselDirective);

    directive.options = {
      images: ['https://example.test/first.png', 'https://example.test/second.png'],
      transitionTime: 0, viewTime: 1, resetInterval: false
    };
    fixture.detectChanges();
    expect(element.style.backgroundImage).toContain('first.png');
    expect(element.style.backgroundSize).toBe('cover');
    expect(element.style.transition).toBe('all 2s ease');

    vi.advanceTimersByTime(1000);
    expect(element.style.backgroundImage).toContain('second.png');

    directive.options = {images: [], transitionTime: 1, viewTime: 1, resetInterval: true};
    expect(element.style.backgroundImage).toBe('');
    fixture.destroy();
  });
});