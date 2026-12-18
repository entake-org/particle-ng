import { ChangeDetectorRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { IdleTimeoutComponent } from './idle-timeout.component';

describe('IdleTimeoutComponent', () => {
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const createComponent = () => {
    class TestBroadcastChannel {
      onmessage: ((event: MessageEvent) => void) | null = null;
      postMessage = vi.fn();
      close = vi.fn();
    }
    vi.stubGlobal('BroadcastChannel', TestBroadcastChannel);
    const fixture = TestBed.createComponent(IdleTimeoutComponent);
    const component = fixture.componentInstance;
    component.initializeBrowserServices();
    vi.spyOn(component, 'initializeBrowserServices').mockImplementation(() => undefined);
    component.idleTimer?.cleanUp();
    const channel = (component as any).channel as TestBroadcastChannel;
    const idleTimer = {
      isTimerExpired: vi.fn(),
      resetTimer: vi.fn(),
      cleanUp: vi.fn()
    };
    (component as any).cd = {detectChanges: vi.fn()} as unknown as ChangeDetectorRef;
    component.idleTimer = idleTimer as any;
    component.timeoutDialog = {close: vi.fn()} as any;
    return {fixture, component, channel, idleTimer};
  };

  it('shows a countdown and synchronizes a reset when activity resumes', () => {
    vi.useFakeTimers();
    const {fixture, component, channel, idleTimer} = createComponent();
    idleTimer.isTimerExpired.mockReturnValue(false);

    component.openDialog();
    expect(component.showDialog).toEqual({});
    vi.advanceTimersByTime(1000);

    expect(channel.postMessage).toHaveBeenCalledWith('RESET');
    expect(idleTimer.resetTimer).toHaveBeenCalled();
    expect(component.showDialog).toBeNull();
    fixture.destroy();
    expect(channel.close).toHaveBeenCalled();
    expect(idleTimer.cleanUp).toHaveBeenCalled();
  });

  it('broadcasts logout when the countdown expires and handles synchronized messages', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(0));
    const {fixture, component, channel, idleTimer} = createComponent();
    const onTimerEnd = vi.fn();
    component.timerEnd.subscribe(onTimerEnd);
    idleTimer.isTimerExpired.mockReturnValue(true);

    component.openDialog();
    vi.advanceTimersByTime(60_000);

    expect(component.count).toBe(0);
    expect(channel.postMessage).toHaveBeenCalledWith('LOGOUT');
    expect(component.showDialog).toBeNull();
    expect(onTimerEnd).toHaveBeenCalledOnce();

    idleTimer.resetTimer.mockClear();
    channel.postMessage.mockClear();
    component.showDialog = {};
    channel.onmessage?.({data: 'RESET'} as MessageEvent);
    expect(idleTimer.resetTimer).toHaveBeenCalledOnce();
    expect(component.showDialog).toBeNull();

    channel.onmessage?.({data: 'LOGOUT'} as MessageEvent);
    expect(onTimerEnd).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });
});