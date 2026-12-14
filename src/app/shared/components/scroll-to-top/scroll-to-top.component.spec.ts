import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ScrollToTopComponent } from './scroll-to-top.component';

describe('ScrollToTopComponent', () => {
  it('tracks scroll position on a supplied element and unregisters its listener', () => {
    const content = document.createElement('div');
    content.scrollTop = 620;
    const fixture = TestBed.createComponent(ScrollToTopComponent);
    fixture.componentRef.setInput('content', content);
    fixture.detectChanges();

    content.dispatchEvent(new Event('scroll'));
    expect(fixture.componentInstance.$scrollTop.value).toBe(620);

    const removeListener = vi.spyOn(fixture.componentInstance as any, '_listener');
    fixture.destroy();
    expect(removeListener).toHaveBeenCalled();
  });

  it('scrolls the supplied content smoothly to the top', () => {
    const content = document.createElement('div');
    content.scroll = vi.fn();
    const fixture = TestBed.createComponent(ScrollToTopComponent);
    fixture.componentRef.setInput('content', content);
    fixture.detectChanges();

    fixture.componentInstance.scrollToTop();

    expect(content.scroll).toHaveBeenCalledWith({top: 0, behavior: 'smooth'});
  });

  it('tracks window scroll and scrolls the window when no content element is supplied', () => {
    const fixture = TestBed.createComponent(ScrollToTopComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const scroll = vi.spyOn(window, 'scroll').mockImplementation(() => undefined);

    Object.defineProperty(window, 'scrollY', {configurable: true, value: 0});
    document.documentElement.scrollTop = 320;
    window.dispatchEvent(new Event('scroll'));
    expect(component.$scrollTop.value).toBe(320);

    component.scrollToTop();
    expect(scroll).toHaveBeenCalledWith({top: 0, behavior: 'smooth'});
    fixture.destroy();
  });
});