import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('adds notifications with generated ids and automatically expires them', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const service = new NotificationService();
    service.setNotificationLife(500);
    const notifications: any[] = [];
    service.getNotifications().subscribe(value => notifications.push([...value]));
    const notification = {summary: 'Saved', detail: 'Complete'} as any;

    service.add(notification);
    expect(notification.id).toBe('AAAAAAAAAA');
    expect(notifications.at(-1)).toEqual([notification]);

    vi.advanceTimersByTime(500);
    expect(notifications.at(-1)).toEqual([]);
  });

  it('removes a matching notification and leaves other ids intact', () => {
    vi.useFakeTimers();
    const service = new NotificationService();
    const first = {id: 'first', summary: 'First'} as any;
    const second = {id: 'second', summary: 'Second'} as any;
    service.add(first);
    const firstId = first.id;
    service.add(second);

    service.deleteNotification(firstId);
    let remaining: any[] = [];
    service.getNotifications().subscribe(value => remaining = [...value]);
    expect(remaining).toEqual([second]);

    service.deleteNotification('missing');
    service.getNotifications().subscribe(value => remaining = [...value]);
    expect(remaining).toEqual([second]);
  });
});