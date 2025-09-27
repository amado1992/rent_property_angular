import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { NgxSpinnerService } from 'ngx-spinner';
import { of } from 'rxjs';

import * as contractsActions from './contracts.actions';
import { ContractsService } from '../services/contracts.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class ContractsEffects {

    constructor(private _actions$: Actions,
        private _contractsService: ContractsService,
        private _spinner: NgxSpinnerService) {
    }

    filterAllContracts$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.filterAllContracts),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._contractsService.filterAllContracts(action.filter).pipe(
                    map(data => {
                        this._spinner.hide();
                        return contractsActions.filterAllContractsComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    addNewContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.addNewContract),
            exhaustMap(action => {
                return this._contractsService.addContract(action.params).pipe(
                    map(data => {
                        return contractsActions.addNewContractComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    saveContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.saveContract),
            map(action => {
                const data = action.params;
                return contractsActions.saveContractComplete({ data });
            })
        )
    );

    updateContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.updateContract),
            exhaustMap(action => {
                return this._contractsService.updateContract(action.params).pipe(
                    map(data => {
                        return contractsActions.updateContractComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    destroyContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.destroyContract),
            exhaustMap(action => {
                return this._contractsService.destroyContract(action.params).pipe(
                    map(data => {
                        return contractsActions.destroyContractComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getcontractsExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.getContractsExportExcel),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._contractsService.exportExcelContract(action.filters).pipe(
                    map(data => {
                        this._spinner.hide();
                        return contractsActions.getContractsExportExcelComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getTypesLeaseBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.getTypesLeaseBySearch),
            exhaustMap(action => {
                return this._contractsService.getTypesLeaseBySearch(action.params).pipe(
                    map(data => {
                        return contractsActions.getTypesLeaseBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllContractsBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.getAllContractsBySearch),
            exhaustMap(action => {
                return this._contractsService.getBySearch(action.params).pipe(
                    map(data => {
                        return contractsActions.getAllContractsBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getContractPdf$ = createEffect(() =>
        this._actions$.pipe(
            ofType(contractsActions.getContractPdf),
            exhaustMap(action => {
                return this._contractsService.getContractPdf(action.params).pipe(
                    map(data => {
                        return contractsActions.getContractPdfComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );
}
