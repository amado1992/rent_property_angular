import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {apiRoutes} from '../../../api-routing';
import {ApiService} from '../../common/services/api.service';
import {Filter, FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class QuotationService {

    constructor(private _apiService: ApiService) {
    }

    get(): Observable<any> {
        return this._apiService.get(apiRoutes.quotationGet);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.quotationGetBySearch, params);
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.quotationFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.quotationAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.quotationUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.quotationDestroy, params);
    }

    getFile(params: any): Observable<any> {
        return this._apiService.getFile(apiRoutes.quotationGetFile, params);
    }

    getFileWithOtherFormat(params: any): Observable<any> {
        return this._apiService.getFile(apiRoutes.quotationGetFileWithOtherFormat, params);
    }

    exportExcel(filters: Filter[]): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.quotationExportExcel, filters);
    }

    sendByEmail(params: any): Observable<any> {
        let path = apiRoutes.quotationByEmail;
        path = path.replace('{id}', params.id);
        return this._apiService.get(path);
    }

    sendToPurchase(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.quotationSendToPurchase, params);
    }

    sendToInvoice(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.quotationSendToInvoice, params);
    }

    sendToInvoiceForStamp(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.quotationSendToInvoiceForStamp, params);
    }
}
