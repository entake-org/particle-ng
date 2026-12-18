import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { NotificationComponent } from './notification.component';
import { NotificationService } from '../../services/notification.service';

describe('NotificationComponent', () => {
  it('renders notification content and delegates dismissal', async () => {
    const notification = {id: 'n1', severity: 'success', summary: 'Saved', detail: 'Changes saved'};
    const service = {
      getNotifications: vi.fn(() => of([notification])),
      deleteNotification: vi.fn()
    };
    const fixture = TestBed.configureTestingModule({
      imports: [NotificationComponent],
      providers: [{provide: NotificationService, useValue: service}]
    }).createComponent(NotificationComponent);

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Saved');
    expect(fixture.nativeElement.textContent).toContain('Changes saved');
    expect(fixture.componentInstance.severityColorMap.success).toBe('bg_green');
    expect(fixture.componentInstance.severityIconMap.success).toBe('fa-check-circle');

    fixture.componentInstance.deleteNotification(notification.id);
    expect(service.deleteNotification).toHaveBeenCalledWith('n1');
  });
});