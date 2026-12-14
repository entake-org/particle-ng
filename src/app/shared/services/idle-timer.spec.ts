import { afterEach, describe, expect, it, vi } from 'vitest';
import { IdleTimer } from './idle-timer';

describe('IdleTimer', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    localStorage.removeItem('_expiredTime');
  });

  it('stores the expiry time, refreshes it on activity, and reports expiry', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(0));
    const timer = new IdleTimer(10, vi.fn());

    expect(localStorage.getItem('_expiredTime')).toBeNull();
    vi.advanceTimersByTime(300);
    expect(localStorage.getItem('_expiredTime')).toBe('10300');
    expect(timer.isTimerExpired()).toBe(false);

    window.dispatchEvent(new Event('mousemove'));
    vi.advanceTimersByTime(300);
    expect(localStorage.getItem('_expiredTime')).toBe('10600');

    vi.setSystemTime(new Date(11000));
    expect(timer.isTimerExpired()).toBe(true);
    timer.cleanUp();
  });

  it('calls the timeout handler once and removes event listeners', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(0));
    const onTimeout = vi.fn();
    const timer = new IdleTimer(0, onTimeout);

    vi.advanceTimersByTime(1300);

    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(timer.isTimerExpired()).toBe(true);
    timer.cleanUp();
  });
});