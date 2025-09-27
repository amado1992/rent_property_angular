import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map} from 'rxjs/operators';
import {of} from 'rxjs';

import {BillService} from '../services/bill.service';
import * as branchOfficesActions from './bills.actions';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class BillsEffects {

    constructor(private _actions$: Actions,
                private _billService: BillService) {
    }

    getAllBills$ = createEffect(() =>
        this._actions$.pipe(
            ofType(branchOfficesActions.getAllBills),
            exhaustMap(action => {
                return this._billService.get().pipe(
                    map(data => {
                        return branchOfficesActions.getAllBillsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    filterAllBills$ = createEffect(() =>
        this._actions$.pipe(
            ofType(branchOfficesActions.filterAllBills),
            exhaustMap(action => {
                return this._billService.filterAll(action.filter).pipe(
                    map(data => {
                        return branchOfficesActions.filterAllBillsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addNewBill$ = createEffect(() =>
        this._actions$.pipe(
            ofType(branchOfficesActions.addNewBill),
            // tap((action) => this.spinner.show()),
            exhaustMap(action => {
                return this._billService.add(action.params).pipe(
                    map(data => {
                        // this.spinner.hide();
                        return branchOfficesActions.addNewBillComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    updateBill$ = createEffect(() =>
        this._actions$.pipe(
            ofType(branchOfficesActions.updateBill),
            exhaustMap(action => {
                return this._billService.update(action.params).pipe(
                    map(data => {
                        return branchOfficesActions.updateBillComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyBill$ = createEffect(() =>
        this._actions$.pipe(
            ofType(branchOfficesActions.destroyBill),
            exhaustMap(action => {
                return this._billService.destroy(action.params).pipe(
                    map(data => {
                        return branchOfficesActions.destroyBillComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );
}
