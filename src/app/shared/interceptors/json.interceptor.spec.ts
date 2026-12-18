import { HttpRequest, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { JsonInterceptor } from './json.interceptor';

describe('JsonInterceptor', () => {
  it('sets the JSON content type on a cloned request and forwards the response', () => {
    const interceptor = new JsonInterceptor();
    const request = new HttpRequest('POST', '/api/items', {name: 'particle'});
    const response = new HttpResponse({body: {saved: true}});
    const forwardedRequest: {value: HttpRequest<any> | null} = {value: null};
    const handle = vi.fn((forwarded: HttpRequest<any>) => {
      forwardedRequest.value = forwarded;
      return of(response);
    });
    let result: any;

    interceptor.intercept(request, {handle} as any).subscribe(value => result = value);

    expect(handle).toHaveBeenCalledOnce();
    expect(forwardedRequest.value).not.toBe(request);
    expect(forwardedRequest.value?.headers.get('Content-Type')).toBe('application/json');
    expect(request.headers.has('Content-Type')).toBe(false);
    expect(result).toBe(response);
  });
});