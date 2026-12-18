import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LayoutFullwidthSidebarComponent } from './layout-fullwidth-sidebar.component';

describe('LayoutFullwidthSidebarComponent', () => {
  let component: LayoutFullwidthSidebarComponent;
  let fixture: ComponentFixture<LayoutFullwidthSidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [LayoutFullwidthSidebarComponent]
})
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayoutFullwidthSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closes the mobile sidebar only when enabled and resized to desktop width', () => {
    const close = vi.fn();
    component.slideover = {slideoverOpen: true, close} as any;

    component.onResize({target: {innerWidth: 1200}});
    expect((component as any).isMobileMode).toBe(false);
    expect(close).toHaveBeenCalledOnce();

    component.onResize({target: {innerWidth: 700}});
    expect((component as any).isMobileMode).toBe(true);
    expect(close).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('mobileSidebarEnabled', false);
    component.onResize({target: {innerWidth: 1200}});
    expect(close).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('headerHeight', '40px');
    fixture.componentRef.setInput('footerHeight', '10px');
    expect(component.stickySidebarHeight).toBe('calc(100vh - 50px)');
  });
});
