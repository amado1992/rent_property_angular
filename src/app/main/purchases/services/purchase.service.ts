import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {apiRoutes} from '../../../api-routing';
import {ApiService} from '../../common/services/api.service';
import {Filter, FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class PurchaseService {

    constructor(private _apiService: ApiService) {
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.purchaseFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.purchaseAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.purchaseUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.purchaseDestroy, params);
    }

    sendToReception(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.purchaseSendToReception, params);
    }

    markAsPaid(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.purchaseMarkAsPaid, params);
    }

    markAsCancelled(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.purchaseMarkAsCancelled, params);
    }

    getFile(params: any): Observable<any> {
        return this._apiService.getFile(apiRoutes.purchaseGetFile, params);
    }

    exportExcel(filters: Filter[]): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.purchaseExportExcel, filters);
    }

    payableFilterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.purchasePayableFilter, filterModel);
    }

    payableMarkAsPaid(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.purchasePayableMarkAsPaid, params);
    }
}
