import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';

import {ApiService} from '../../common/services/api.service';
import {apiRoutes} from '../../../api-routing';
import {FilterModel} from '../../common/models/filter.model';

@Injectable({
    providedIn: 'root'
})
export class AnnexService {

    constructor(private _apiService: ApiService) {
    }

    get(): Observable<any> {
        return this._apiService.get(apiRoutes.companyAnnexGet);
    }

    filterAll(filterModel: FilterModel): Observable<any> {
        return this._apiService.filterAll(apiRoutes.companyAnnexFilter, filterModel);
    }

    add(params: any): Observable<any> {
        return this._apiService.post(apiRoutes.companyAnnexAdd, params);
    }

    update(params: any): Observable<any> {
        return this._apiService.put(apiRoutes.companyAnnexUpdate, params);
    }

    destroy(params: any): Observable<any> {
        return this._apiService.delete(apiRoutes.companyAnnexDestroy, params);
    }

    getAnnexPdf(params: any): Observable<any> {
        return this._apiService.getByHttpParamsPdfAnnex(apiRoutes.companyAnnexPdf, params);
    }

    exportExcelAnnex(filterModel: FilterModel): Observable<any> {
        return this._apiService.getExportExcelNew(apiRoutes.companyAnnexExcel, filterModel);
    }

    getBySearch(params: any): Observable<any> {
        return this._apiService.getBySearch(apiRoutes.companyAnnextGetBySearch, params);
    }
}
