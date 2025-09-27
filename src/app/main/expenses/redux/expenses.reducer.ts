import { Action, createReducer, on } from '@ngrx/store';

import * as expensesActions from '../../expenses/redux/expenses.actions';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { FilterModel } from '../../common/models/filter.model';
import { GeneralUtil } from '../../common/utils/general.util';
import { ExpenseModel } from '../models/expense.model';

export class ExpenseState {
    expenses: DataWithFilter<ExpenseModel>;

    constructor() {
        this.expenses = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _expensesReducer = createReducer(
    new ExpenseState(),
    on(expensesActions.filterAllExpenses, (state, { filter }) => ({
        ...state,
        expenses: GeneralUtil.setWithFilter(filter, state.expenses.value, state.expenses.total)
    })),
    on(expensesActions.filterAllExpensesComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.expenses.filter };
        return {
            ...state,
            expenses: GeneralUtil.setWithFilter(newFilter, newArray, total)
        }
    })
);

export function expensesReducer(state: ExpenseState | undefined, action: Action) {
    return _expensesReducer(state, action);
}
