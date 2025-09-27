import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { of } from 'rxjs';

import * as PropertiesActions from './properties.actions';
import { PropertiesService } from '../services/properties.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class PropertiesEffects {

    constructor(private _actions$: Actions,
        private _propertiesService: PropertiesService,
        private _spinner: NgxSpinnerService) {
    }

    filterAllproperties$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.filterAllProperties),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._propertiesService.filterAllproperties(action.filter).pipe(
                    map(data => {
                        this._spinner.hide();
                        return PropertiesActions.filterAllPropertiesComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    addNewProperty$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.addNewProperty),
            exhaustMap(action => {
                return this._propertiesService.addProperty(action.params).pipe(
                    map(data => {
                        return PropertiesActions.addNewPropertyComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    saveProperty$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.saveProperty),
            map(action => {
                const data = action.params;
                return PropertiesActions.savePropertyComplete({ data });
            })
        )
    );

    updateProperty$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.updateProperty),
            exhaustMap(action => {
                return this._propertiesService.updateProperty(action.params).pipe(
                    map(data => {
                        return PropertiesActions.updatePropertyComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    destroyProperty$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.destroyProperty),
            exhaustMap(action => {
                return this._propertiesService.destroyProperty(action.params).pipe(
                    map(data => {
                        return PropertiesActions.destroyPropertyComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getPropertiesExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.getPropertiesExportExcel),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._propertiesService.exportExcelProperty(action.filters).pipe(
                    map(data => {
                        this._spinner.hide();
                        return PropertiesActions.getPropertiesExportExcelComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllTypesPropertyBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.getAllTypesPropertyBySearch),
            exhaustMap(action => {
                return this._propertiesService.getTypesPropertyBySearch(action.params).pipe(
                    map(data => {
                        return PropertiesActions.getAllTypesPropertyBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllPropertiesBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(PropertiesActions.getAllPropertiesBySearch),
            exhaustMap(action => {
                return this._propertiesService.getBySearch(action.params).pipe(
                    map(data => {
                        return PropertiesActions.getAllPropertiesBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );
}
