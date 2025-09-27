import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { apiRoutes } from '../../../api-routing';
import { Filter, FilterModel } from '../../common/models/filter.model';
import { ApiService } from '../../common/services/api.service';

@Injectable({
    providedIn: 'root'
})
export class UnitsService {

    constructor(private _apiService: ApiService) {
    }
    
    addUnit(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.unitAdd, params);
    }

    filterAllUnits(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.unitFilter, filterModel);
    }

    destroyUnit(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.unitDestroy, params);
    }

    updateUnit(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.unitUpdate, params);
    }

    exportExcelUnit(filters: any): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.unitExportExcel, filters);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.typeUnitGetBySearch, params);
    }
}
