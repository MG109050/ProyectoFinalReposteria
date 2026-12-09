import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { Pedidos, PedidosPayload, PedidosUpdatePayload } from '../models/pedidos';

@Injectable({ providedIn: 'root' })
export class PedidosService extends WritableApiService<Pedidos, PedidosPayload, PedidosUpdatePayload> {
  protected readonly resource = 'pedido';

  entregar(id: number): Observable<Pedidos> {
    return this.http.post<ApiResponse<Pedidos>>(`${this.url}/${id}/entrega`, {}).pipe(map((r) => r.data));
  }
}
