import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { of } from 'rxjs';

import * as proprietorsActions from './proprietors.actions';
import { ProprietorsService } from '../services/proprietors.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class ProprietorsEffects {

    constructor(private _actions$: Actions,
        private _proprietorsService: ProprietorsService,
        private _spinner: NgxSpinnerService) {
    }

    filterAllproprietors$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.filterAllProprietors),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._proprietorsService.filterAllProprietors(action.filter).pipe(
                    map(data => {
                        this._spinner.hide();
                        return proprietorsActions.filterAllProprietorsComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    addNewProprietary$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.addNewProprietary),
            exhaustMap(action => {
                return this._proprietorsService.addProprietary(action.params).pipe(
                    map(data => {
                        return proprietorsActions.addNewProprietaryComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    saveProprietary$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.saveProprietary),
            map(action => {
                const data = action.params;
                return proprietorsActions.saveProprietaryComplete({ data });
            })
        )
    );

    updateProprietary$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.updateProprietary),
            exhaustMap(action => {
                return this._proprietorsService.updateProprietary(action.params).pipe(
                    map(data => {
                        return proprietorsActions.updateProprietaryComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    destroyProprietary$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.destroyProprietary),
            exhaustMap(action => {
                return this._proprietorsService.destroyProprietary(action.params).pipe(
                    map(data => {
                        return proprietorsActions.destroyProprietaryComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getproprietorsExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.getProprietorsExportExcel),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._proprietorsService.exportExcelProprietary(action.filters).pipe(
                    map(data => {
                        this._spinner.hide();
                        return proprietorsActions.getProprietorsExportExcelComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllProprietorsBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(proprietorsActions.getAllProprietorsBySearch),
            exhaustMap(action => {
                return this._proprietorsService.getBySearch(action.params).pipe(
                    map(data => {
                        return proprietorsActions.getAllProprietorsBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );
}
