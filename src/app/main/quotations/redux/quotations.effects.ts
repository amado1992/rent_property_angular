import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map, tap} from 'rxjs/operators';
import {NgxSpinnerService} from 'ngx-spinner';
import {of} from 'rxjs';

import * as quotationsActions from './quotations.actions';
import {QuotationService} from '../services/quotation.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class QuotationsEffects {

    constructor(private _actions$: Actions,
                private _quotationService: QuotationService,
                private _spinner: NgxSpinnerService) {
    }

    getAllQuotations$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.getAllQuotations),
            exhaustMap(action => {
                return this._quotationService.get().pipe(
                    map(data => {
                        return quotationsActions.getAllQuotationsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getAllQuotationsBySearch$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.getAllQuotationsBySearch),
            exhaustMap(action => {
                return this._quotationService.getBySearch(action.params).pipe(
                    map(data => {
                        return quotationsActions.getAllQuotationsBySearchComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );



    filterAllQuotations$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.filterAllQuotations),
            exhaustMap(action => {
                return this._quotationService.filterAll(action.filter).pipe(
                    map(data => {
                        return quotationsActions.filterAllQuotationsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addNewQuotation$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.addNewQuotation),
            // tap((action) => this.spinner.show()),
            exhaustMap(action => {
                return this._quotationService.add(action.params).pipe(
                    map(data => {
                        // this.spinner.hide();
                        return quotationsActions.addNewQuotationComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    saveQuotation$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.saveQuotation),
            map(action => {
                const data = action.params;
                return quotationsActions.saveQuotationComplete({data});
            })
        )
    );

    updateQuotation$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.updateQuotation),
            exhaustMap(action => {
                return this._quotationService.update(action.params).pipe(
                    map(data => {
                        return quotationsActions.updateQuotationComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyQuotation$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.destroyQuotation),
            exhaustMap(action => {
                return this._quotationService.destroy(action.params).pipe(
                    map(data => {
                        return quotationsActions.destroyQuotationComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getQuotationFile$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.getQuotationFile),
            exhaustMap(action => {
                return this._quotationService.getFile(action.params).pipe(
                    map(data => {
                        return quotationsActions.getQuotationFileComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getQuotationFileWithOtherFormat$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.getQuotationFileWithOtherFormat),
            exhaustMap(action => {
                return this._quotationService.getFileWithOtherFormat(action.params).pipe(
                    map(data => {
                        return quotationsActions.getQuotationFileWithOtherFormatComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getQuotationsExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.getQuotationsExportExcel),
            exhaustMap(action => {
                return this._quotationService.exportExcel(action.filters).pipe(
                    map(data => {
                        return quotationsActions.getQuotationsExportExcelComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    sendQuotationByEmail$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.sendQuotationByEmail),
            tap((action) => this._spinner.show()),
            exhaustMap(action => {
                return this._quotationService.sendByEmail(action.params).pipe(
                    map(data => {
                        this._spinner.hide();
                        return quotationsActions.sendQuotationByEmailComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    sendQuotationToPurchase$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.sendQuotationToPurchase),
            exhaustMap(action => {
                return this._quotationService.sendToPurchase(action.params).pipe(
                    map(data => {
                        return quotationsActions.sendQuotationToPurchaseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    sendQuotationToInvoice$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.sendQuotationToInvoice),
            exhaustMap(action => {
                return this._quotationService.sendToInvoice(action.params).pipe(
                    map(data => {
                        return quotationsActions.sendQuotationToInvoiceComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    sendQuotationToInvoiceForStamp$ = createEffect(() =>
        this._actions$.pipe(
            ofType(quotationsActions.sendQuotationToInvoiceForStamp),
            exhaustMap(action => {
                return this._quotationService.sendToInvoiceForStamp(action.params).pipe(
                    map(data => {
                        return quotationsActions.sendQuotationToInvoiceForStampComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );
}
