import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map} from 'rxjs/operators';
import {of} from 'rxjs';

import * as paymentsActions from './payments.actions';
import * as generalActions from '../../common/redux/general.actions';
import {PaymentService} from '../services/payment.service';

@Injectable()
export class PaymentsEffects {

    constructor(private _actions$: Actions,
                private _paymentService: PaymentService) {
    }

    getAllPayments$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.getAllPayments),
            exhaustMap(action => {
                return this._paymentService.get().pipe(
                    map(data => {
                        return paymentsActions.getAllPaymentsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    filterAllPayments$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.filterAllPayments),
            exhaustMap(action => {
                return this._paymentService.filterAll(action.filter).pipe(
                    map(data => {
                        return paymentsActions.filterAllPaymentsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addNewPayment$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.addNewPayment),
            exhaustMap(action => {
                return this._paymentService.add(action.params).pipe(
                    map(data => {
                        return paymentsActions.addNewPaymentComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    updatePayment$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.updatePayment),
            exhaustMap(action => {
                return this._paymentService.update(action.params).pipe(
                    map(data => {
                        return paymentsActions.updatePaymentComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyPayment$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.destroyPayment),
            exhaustMap(action => {
                return this._paymentService.destroy(action.params).pipe(
                    map(data => {
                        return paymentsActions.destroyPaymentComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getPaymentPdf$ = createEffect(() =>
            this._actions$.pipe(
                ofType(paymentsActions.getPaymentPdf),
                exhaustMap(action => {
                    return this._paymentService.getPaymentPdf(action.params).pipe(
                        map(data => {
                            return paymentsActions.getPaymentPdfComplete({ data });
                        }),
                        catchError(error => of(generalActions.finish_state({ error })))
                    );
                })
            )
        );

        getExportExcelPayments$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.getExportExcelPayments),
            exhaustMap(action => {
                return this._paymentService.getExportExcelPayments(action.filter).pipe(
                    map(data => {
                        return paymentsActions.getExportExcelPaymentsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    filterAllPaymentsContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.filterAllPaymentsContract),
            exhaustMap(action => {
                return this._paymentService.filterAll(action.filter).pipe(
                    map(data => {
                        return paymentsActions.filterAllPaymentsContractComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getExportExcelPaymentsContract$ = createEffect(() =>
        this._actions$.pipe(
            ofType(paymentsActions.getExportExcelPaymentsContract),
            exhaustMap(action => {
                return this._paymentService.getExportExcelPaymentsContract(action.filter).pipe(
                    map(data => {
                        return paymentsActions.getExportExcelPaymentsContractComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );
}
