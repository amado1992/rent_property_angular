import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { of } from 'rxjs';

import * as annexesActions from './company-annexes.actions';
import * as generalActions from '../../common/redux/general.actions';
import { AnnexService } from '../services/company-annexes.service';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable()
export class AnnexesEffects {

    constructor(private _actions$: Actions,
        private _annexService: AnnexService,
        private _spinner: NgxSpinnerService) {
    }

    getAllAnnexes$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.getAllAnnexes),
            exhaustMap(action => {
                return this._annexService.get().pipe(
                    map(data => {
                        return annexesActions.getAllAnnexesComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    filterAllAnnexes$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.filterAllAnnexes),
            exhaustMap(action => {
                return this._annexService.filterAll(action.filter).pipe(
                    map(data => {
                        return annexesActions.filterAllAnnexesComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    addNewAnnex$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.addNewAnnex),
            exhaustMap(action => {
                return this._annexService.add(action.params).pipe(
                    map(data => {
                        return annexesActions.addNewAnnexComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    updateAnnex$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.updateAnnex),
            exhaustMap(action => {
                return this._annexService.update(action.params).pipe(
                    map(data => {
                        return annexesActions.updateAnnexComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    destroyAnnex$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.destroyAnnex),
            exhaustMap(action => {
                return this._annexService.destroy(action.params).pipe(
                    map(data => {
                        return annexesActions.destroyAnnexComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAnnexExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.getAnnexesExportExcel),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._annexService.exportExcelAnnex(action.filters).pipe(
                    map(data => {
                        this._spinner.hide();
                        return annexesActions.getAnnexesExportExcelComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAnnexPdf$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.getAnnexPdf),
            exhaustMap(action => {
                return this._annexService.getAnnexPdf(action.params).pipe(
                    map(data => {
                        return annexesActions.getAnnexPdfComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    getAllAnnexesBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.getAllAnnexesBySearch),
            exhaustMap(action => {
                return this._annexService.getBySearch(action.params).pipe(
                    map(data => {
                        return annexesActions.getAllAnnexesBySearchComplete({ data });
                    }),
                    catchError(error => of(generalActions.finish_state({ error })))
                );
            })
        )
    );

    saveAnnexest$ = createEffect(() =>
        this._actions$.pipe(
            ofType(annexesActions.saveAnnex),
            map(action => {
                const data = action.params;
                return annexesActions.saveAnnexComplete({ data });
            })
        )
    );

}
