import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Postres, PostresPayload } from '../models/postres';

@Injectable({ providedIn: 'root' })
export class PostresService extends WritableApiService<Postres, PostresPayload> {
  protected readonly resource = 'postre';
}
