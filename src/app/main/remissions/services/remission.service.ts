import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {apiRoutes} from '../../../api-routing';
import {ApiService} from '../../common/services/api.service';
import {FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class RemissionService {

    constructor(private _apiService: ApiService) {
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.remissionFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.remissionAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.remissionUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.remissionDestroy, params);
    }

    getFile(params: any): Observable<any> {
        return this._apiService.getFile(apiRoutes.remissionGetFile, params);
    }
}
