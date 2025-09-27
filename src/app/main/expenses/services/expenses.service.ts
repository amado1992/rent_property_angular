import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {ApiService} from '../../common/services/api.service';
import {apiRoutes} from '../../../api-routing';
import {FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class ExpenseService {

    constructor(private _apiService: ApiService) {
    }

    get(): Observable<any> {
        return this._apiService.get(apiRoutes.expenseGet);
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.expenseFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.expenseAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.expenseUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.expenseDestroy, params);
    }

    exportExcel(filterModel: FilterModel): Observable<any> {
        return this._apiService.getExportExcelNew(apiRoutes.expenseExportExcel, filterModel);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.expenseGetBySearch, params);
    }
}
