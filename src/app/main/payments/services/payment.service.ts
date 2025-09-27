import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {ApiService} from '../../common/services/api.service';
import {apiRoutes} from '../../../api-routing';
import {FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class PaymentService {

    constructor(private _apiService: ApiService) {
    }

    get(): Observable<any> {
        return this._apiService.get(apiRoutes.paymentGet);
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.paymentFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.paymentAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.paymentUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.paymentDestroy, params);
    }

    getPaymentPdf(params: any): Observable<any> {
        return this._apiService.getPaymentPdfByHttpParams(apiRoutes.paymentPdf, params);
    }

    getExportExcelPayments(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.getExportExcelPayments, filterModel);
    }

    getExportExcelPaymentsContract(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.getExportExcelPaymentsContract, filterModel);
    }
}
