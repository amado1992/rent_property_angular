import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map} from 'rxjs/operators';
import {of} from 'rxjs';

import * as purchasesActions from './purchases.actions';
import {PurchaseService} from '../services/purchase.service';
import {ReceptionService} from '../services/reception.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class PurchasesEffects {

    constructor(private _actions$: Actions,
                private _purchaseService: PurchaseService,
                private _receptionService: ReceptionService) {
    }

    filterAllPurchases$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.filterAllPurchases),
            exhaustMap(action => {
                return this._purchaseService.filterAll(action.filter).pipe(
                    map(data => {
                        return purchasesActions.filterAllPurchasesComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addNewPurchase$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.addNewPurchase),
            // tap((action) => this.spinner.show()),
            exhaustMap(action => {
                return this._purchaseService.add(action.params).pipe(
                    map(data => {
                        // this.spinner.hide();
                        return purchasesActions.addNewPurchaseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    savePurchase$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.savePurchase),
            map(action => {
                const data = action.params;
                return purchasesActions.savePurchaseComplete({data});
            })
        )
    );

    updatePurchase$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.updatePurchase),
            exhaustMap(action => {
                return this._purchaseService.update(action.params).pipe(
                    map(data => {
                        return purchasesActions.updatePurchaseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyPurchase$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.destroyPurchase),
            exhaustMap(action => {
                return this._purchaseService.destroy(action.params).pipe(
                    map(data => {
                        return purchasesActions.destroyPurchaseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    sendPurchaseToReception$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.sendPurchaseToReception),
            exhaustMap(action => {
                return this._purchaseService.sendToReception(action.params).pipe(
                    map(data => {
                        return purchasesActions.sendPurchaseToReceptionComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    markPurchaseAsPaid$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.markPurchaseAsPaid),
            exhaustMap(action => {
                return this._purchaseService.markAsPaid(action.params).pipe(
                    map(data => {
                        return purchasesActions.markPurchaseAsPaidComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state(error)))
                );
            })
        )
    );

    markPurchaseAsCancelled$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.markPurchaseAsCancelled),
            exhaustMap(action => {
                return this._purchaseService.markAsCancelled(action.params).pipe(
                    map(data => {
                        return purchasesActions.markPurchaseAsCancelledComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state(error)))
                );
            })
        )
    );

    getPurchaseFile$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.getPurchaseFile),
            exhaustMap(action => {
                return this._purchaseService.getFile(action.params).pipe(
                    map(data => {
                        return purchasesActions.getPurchaseFileComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getPurchasesExportExcel$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.getPurchasesExportExcel),
            exhaustMap(action => {
                return this._purchaseService.exportExcel(action.filters).pipe(
                    map(data => {
                        return purchasesActions.getPurchasesExportExcelComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    filterAllReceptions$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.filterAllReceptions),
            exhaustMap(action => {
                return this._receptionService.filterAll(action.filter).pipe(
                    map(data => {
                        return purchasesActions.filterAllReceptionsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    saveReception$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.saveReception),
            map(action => {
                const data = action.params;
                return purchasesActions.saveReceptionComplete({data});
            })
        )
    );

    updateReception$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.updateReception),
            exhaustMap(action => {
                return this._receptionService.update(action.params).pipe(
                    map(data => {
                        return purchasesActions.updateReceptionComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    markReceptionAsReceived$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.markReceptionAsReceived),
            exhaustMap(action => {
                return this._receptionService.markAsReceived(action.params).pipe(
                    map(data => {
                        return purchasesActions.markReceptionAsReceivedComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getReceptionFile$ = createEffect(() =>
        this._actions$.pipe(
            ofType(purchasesActions.getReceptionFile),
            exhaustMap(action => {
                return this._receptionService.getFile(action.params).pipe(
                    map(data => {
                        return purchasesActions.getReceptionFileComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );
}
