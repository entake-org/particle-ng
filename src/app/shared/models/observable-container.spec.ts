import { defer, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ObservableContainer } from './observable-container';

describe('ObservableContainer', () => {
  it('re-subscribes to the source whenever refreshed', () => {
    let sourceSubscriptions = 0;
    const container = new ObservableContainer(defer(() => of(++sourceSubscriptions)));
    const values: number[] = [];

    container.observable.subscribe(value => values.push(value));
    container.refresh();

    expect(values).toEqual([1, 2]);
    expect(sourceSubscriptions).toBe(2);
  });
});