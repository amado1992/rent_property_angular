import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { apiRoutes } from '../../../api-routing';
import { Filter, FilterModel } from '../../common/models/filter.model';
import { ApiService } from '../../common/services/api.service';

@Injectable({
    providedIn: 'root'
})
export class PropertiesService {

    constructor(private _apiService: ApiService) {
    }
    
    addProperty(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.propertyAdd, params);
    }

    filterAllproperties(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.propertyFilter, filterModel);
    }

    destroyProperty(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.propertyDestroy, params);
    }

    updateProperty(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.propertyUpdate, params);
    }

    exportExcelProperty(filters: any): Observable<any> {
        return this._apiService.getExportExcel(apiRoutes.propertyExportExcel, filters);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.propertyGetBySearch, params);
    }

    getTypesPropertyBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.typePropertyGetBySearch, params);
    }
}
