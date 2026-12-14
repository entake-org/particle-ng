import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { BaseDataService } from './base-data.service';

class TestDataService extends BaseDataService {
  ignore404 = false;
  server = false;

  protected override getBaseUrl(): string {
    return '/api';
  }

  protected override ignoreNoResultsError(): boolean {
    return this.ignore404;
  }

  protected override isServer(): boolean {
    return this.server;
  }
}

describe('BaseDataService', () => {
  const createService = () => {
    const http = {
      get: vi.fn(() => of({data: ['item']})),
      post: vi.fn(() => of({saved: true})),
      put: vi.fn(() => of({updated: true})),
      delete: vi.fn(() => of({deleted: true}))
    };
    return {http, service: new TestDataService(http as unknown as HttpClient)};
  };

  it('prepares get, list, and file requests with the correct url and options', async () => {
    const {http, service} = createService();
    const params = new HttpParams().set('page', 2);

    expect(await firstValueFrom(service.handleGet('/items', params))).toEqual({data: ['item']});
    expect(http.get).toHaveBeenLastCalledWith('/api/items', {responseType: 'json', params});
    expect(await firstValueFrom(service.handleGetList('/items'))).toEqual(['item']);
    expect(await firstValueFrom(service.handleFileGet('/file', params))).toEqual({data: ['item']});
    expect(http.get).toHaveBeenLastCalledWith('/api/file', {responseType: 'arraybuffer', params});
    expect(await firstValueFrom(service.handleGetOne('/items'))).toEqual({data: ['item']});
  });

  it('serializes post and put payloads and forwards delete requests', async () => {
    const {http, service} = createService();
    const payload = {name: 'particle'};

    expect(await firstValueFrom(service.handlePost('/items', payload))).toEqual({saved: true});
    expect(http.post).toHaveBeenLastCalledWith('/api/items', JSON.stringify(payload), {responseType: 'json'});
    expect(await firstValueFrom(service.handlePostWithFileResponse('/upload', payload))).toEqual({saved: true});
    expect(http.post).toHaveBeenLastCalledWith('/api/upload', JSON.stringify(payload), {responseType: 'arraybuffer'});
    expect(await firstValueFrom(service.handlePut('/items/1', payload))).toEqual({updated: true});
    expect(http.put).toHaveBeenLastCalledWith('/api/items/1', JSON.stringify(payload), {responseType: 'json'});
    expect(await firstValueFrom(service.handleDelete('/items/1'))).toEqual({deleted: true});
    expect(http.delete).toHaveBeenCalledWith('/api/items/1');
  });

  it('handles ignored 404s, server errors, and propagated client errors', async () => {
    const {http, service} = createService();
    const missing = new HttpErrorResponse({status: 404, statusText: 'Not Found'});
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    http.get.mockReturnValue(throwError(() => missing));

    await expect(firstValueFrom(service.handleGet('/missing'))).rejects.toBe(missing);
    expect(consoleError).toHaveBeenCalledWith(missing);

    service.ignore404 = true;
    expect(await firstValueFrom(service.handleGetList('/missing'))).toEqual([]);
    expect(await firstValueFrom(service.handleGetOne('/missing'))).toEqual({});

    service.ignore404 = false;
    service.server = true;
    expect(await firstValueFrom(service.handleGet('/missing'))).toEqual({});
    expect(await firstValueFrom(service.handleObservableError(missing))).toBeNull();
    consoleError.mockRestore();
  });
});