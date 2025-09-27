import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { of } from 'rxjs';

import * as unitsActions from './units.actions';
import { UnitsService } from '../services/units.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class UnitsEffects {

    constructor(private _actions$: Actions,
        private _unitsService: UnitsService,
        private _spinner: NgxSpinnerService) {
    }

    filterAllunits$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.filterAllUnits),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._unitsService.filterAllUnits(action.filter).pipe(
                    map(data => {
                        this._spinner.hide();
                        return unitsActions.filterAllUnitsComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    addNewunit$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.addNewUnit),
            exhaustMap(action => {
                return this._unitsService.addUnit(action.params).pipe(
                    map(data => {
                        return unitsActions.addNewUnitComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    saveunit$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.saveUnit),
            map(action => {
                const data = action.params;
                return unitsActions.saveUnitComplete({ data });
            })
        )
    );

    updateunit$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.updateUnit),
            exhaustMap(action => {
                return this._unitsService.updateUnit(action.params).pipe(
                    map(data => {
                        return unitsActions.updateUnitComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    destroyunit$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.destroyUnit),
            exhaustMap(action => {
                return this._unitsService.destroyUnit(action.params).pipe(
                    map(data => {
                        return unitsActions.destroyUnitComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getunitsExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.getUnitsExportExcel),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._unitsService.exportExcelUnit(action.filters).pipe(
                    map(data => {
                        this._spinner.hide();
                        return unitsActions.getUnitsExportExcelComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllTypesunitBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(unitsActions.getAllTypesUnitBySearch),
            exhaustMap(action => {
                return this._unitsService.getBySearch(action.params).pipe(
                    map(data => {
                        return unitsActions.getAllTypesUnitBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );
}
