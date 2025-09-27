import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { apiRoutes } from '../../../api-routing';
import { Filter, FilterModel } from '../../common/models/filter.model';
import { ApiService } from '../../common/services/api.service';

@Injectable({
    providedIn: 'root'
})
export class ContractsService {

    constructor(private _apiService: ApiService) {
    }
    
    addContract(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.contractAdd, params);
    }

    filterAllContracts(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.contractFilter, filterModel);
    }

    destroyContract(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.contractDestroy, params);
    }

    updateContract(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.contractUpdate, params);
    }

    exportExcelContract(filters: any): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.contractExportExcel, filters);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.contractGetBySearch, params);
    }

    getTypesLeaseBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.typesLeaseGetBySearch, params);
    }

    getContractPdf(params: any): Observable<any> {
        return this._apiService.getByHttpParams(apiRoutes.contractPdf, params);
    }
}
