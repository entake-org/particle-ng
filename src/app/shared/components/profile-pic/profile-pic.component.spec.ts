import { OverlayModule } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ProfilePicComponent } from './profile-pic.component';

describe('ProfilePicComponent', () => {
  it('normalizes gravatar email and uses the configured image size', () => {
    const component = new ProfilePicComponent();
    component.size = '64px';
    component.gravatarEmail = '  USER@example.com  ';

    expect(component.url).toMatch(/^url\(https:\/\/www\.gravatar\.com\/avatar\/[a-f0-9]{32}\?d=retro&s=64\)$/);
  });

  it('uses custom image urls and ignores an empty url', () => {
    const component = new ProfilePicComponent();
    component.imageUrl = 'https://example.test/avatar.png';
    component.imageUrl = '';

    expect(component.url).toBe('url(https://example.test/avatar.png)');
  });

  it('renders configured dimensions and refreshes the gravatar image in its template', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [ProfilePicComponent, OverlayModule]
    }).createComponent(ProfilePicComponent);
    fixture.componentRef.setInput('size', '64px');
    fixture.componentRef.setInput('margin', '4px');
    fixture.componentRef.setInput('toolTip', 'User avatar');
    fixture.componentRef.setInput('tooltipDisabled', true);
    fixture.componentRef.setInput('imageUrl', 'https://example.test/avatar.png');
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('.ptl_profile_pic') as HTMLDivElement;
    expect(image.style.height).toBe('64px');
    expect(image.style.width).toBe('64px');
    expect(image.style.margin).toBe('4px');
    expect(image.style.backgroundImage).toContain('https://example.test/avatar.png');

    fixture.componentRef.setInput('gravatarEmail', ' USER@example.com ');
    fixture.detectChanges();
    expect(image.style.backgroundImage).toContain('www.gravatar.com/avatar/');
    fixture.destroy();
  });
});