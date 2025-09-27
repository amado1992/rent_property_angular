import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {apiRoutes} from '../../../api-routing';
import {ApiService} from '../../common/services/api.service';
import {FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class ReceptionService {
    constructor(private _apiService: ApiService) {
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.receptionFilter, filterModel);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.receptionUpdate, params);
    }

    markAsReceived(params: any): Observable<any> {
        return this._apiService.patch(apiRoutes.receptionMarkAsReceived, params);
    }

    getFile(params: any): Observable<any> {
        return this._apiService.getFile(apiRoutes.receptionGetFile, params);
    }
}
