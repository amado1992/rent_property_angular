import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { apiRoutes } from '../../../api-routing';
import { Filter, FilterModel } from '../../common/models/filter.model';
import { ApiService } from '../../common/services/api.service';

@Injectable({
    providedIn: 'root'
})
export class ProprietorsService {

    constructor(private _apiService: ApiService) {
    }
    
    addProprietary(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.proprietaryAdd, params);
    }

    filterAllProprietors(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.proprietaryFilter, filterModel);
    }

    destroyProprietary(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.proprietaryDestroy, params);
    }

    updateProprietary(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.proprietaryUpdate, params);
    }

    exportExcelProprietary(filters: any): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.proprietaryExportExcel, filters);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.proprietaryGetBySearch, params);
    }
}
