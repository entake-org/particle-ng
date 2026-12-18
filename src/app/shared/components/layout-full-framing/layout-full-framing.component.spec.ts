import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LayoutFullFramingComponent } from './layout-full-framing.component';

describe('LayoutFullwidthHeaderComponent', () => {
  let component: LayoutFullFramingComponent;
  let fixture: ComponentFixture<LayoutFullFramingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [LayoutFullFramingComponent]
})
    .compileComponents();

    fixture = TestBed.createComponent(LayoutFullFramingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates mobile mode, closes an open sidebar above the mobile breakpoint, and calculates content heights', () => {
    const close = vi.fn();
    component.slideover = {slideoverOpen: true, close} as any;

    component.onResize({target: {innerWidth: 900}});
    expect((component as any).isMobileMode).toBe(true);
    expect(close).toHaveBeenCalledOnce();

    component.onResize({target: {innerWidth: 700}});
    expect(close).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('mobileSidebarEnabled', false);
    component.onResize({target: {innerWidth: 1200}});
    expect((component as any).isMobileMode).toBe(false);
    expect(close).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('headerHeight', '60px');
    fixture.componentRef.setInput('footerHeight', '20px');
    expect(component.stickySidebarHeight).toBe('calc(100vh - 80px)');
    expect(component.contentSidebarHeight).toBe('calc(100% - 80px)');
  });
});
