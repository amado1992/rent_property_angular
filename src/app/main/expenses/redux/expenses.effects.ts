import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map, tap} from 'rxjs/operators';
import {of} from 'rxjs';

import * as expensesActions from './expenses.actions';
import * as generalActions from '../../common/redux/general.actions';
import {ExpenseService} from '../services/expenses.service';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable()
export class ExpensesEffects {

    constructor(private _actions$: Actions,
                private _expenseService: ExpenseService,
            private _spinner: NgxSpinnerService) {
    }

    getAllExpenses$ = createEffect(() =>
        this._actions$.pipe(
            ofType(expensesActions.getAllExpenses),
            exhaustMap(action => {
                return this._expenseService.get().pipe(
                    map(data => {
                        return expensesActions.getAllExpensesComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    filterAllExpenses$ = createEffect(() =>
        this._actions$.pipe(
            ofType(expensesActions.filterAllExpenses),
            exhaustMap(action => {
                return this._expenseService.filterAll(action.filter).pipe(
                    map(data => {
                        return expensesActions.filterAllExpensesComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addNewExpense$ = createEffect(() =>
        this._actions$.pipe(
            ofType(expensesActions.addNewExpense),
            exhaustMap(action => {
                return this._expenseService.add(action.params).pipe(
                    map(data => {
                        return expensesActions.addNewExpenseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    updateExpense$ = createEffect(() =>
        this._actions$.pipe(
            ofType(expensesActions.updateExpense),
            exhaustMap(action => {
                return this._expenseService.update(action.params).pipe(
                    map(data => {
                        return expensesActions.updateExpenseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyExpense$ = createEffect(() =>
        this._actions$.pipe(
            ofType(expensesActions.destroyExpense),
            exhaustMap(action => {
                return this._expenseService.destroy(action.params).pipe(
                    map(data => {
                        return expensesActions.destroyExpenseComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getAnnexExportExcel$ = createEffect(() =>
            this._actions$.pipe(
                ofType(expensesActions.getExpenseExportExcel),
                tap((action) => this._spinner.show()),
                exhaustMap(action => {
                    return this._expenseService.exportExcel(action.filters).pipe(
                        map(data => {
                            this._spinner.hide();
                            return expensesActions.getExpenseExportExcelComplete({ data });
                        }),
                        catchError(error => of(generalActions.finish_state({ error })))
                    );
                })
            )
        );

        getExpensesBySearch$ = createEffect(() =>
            this._actions$.pipe(
                ofType(expensesActions.getAllExpensesBySearch),
                exhaustMap(action => {
                    return this._expenseService.getBySearch(action.params).pipe(
                        map(data => {
                            return expensesActions.getAllExpensesBySearchComplete({ data });
                        }),
                        catchError(error => of(generalActions.finish_state({ error })))
                    );
                })
            )
        );
}
