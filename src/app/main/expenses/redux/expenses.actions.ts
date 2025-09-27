import {createAction, props} from '@ngrx/store';

import {FilterModel} from '../../common/models/filter.model';

export const getAllExpenses = createAction('[Expenses] Get All Expenses');
export const getAllExpensesComplete = createAction('[Expenses] Get All Expenses Complete', props<{ data: any }>());

export const filterAllExpenses = createAction('[Expenses] Filter All Expenses', props<{ filter: FilterModel }>());
export const filterAllExpensesComplete = createAction('[Expenses] Filter All Expenses Complete', props<{ data: any }>());

export const addNewExpense = createAction('[Expenses] Add New Expense', props<{ params: any }>());
export const addNewExpenseComplete = createAction('[Expenses] Add New Expense Complete', props<{ data: any }>());

export const updateExpense = createAction('[Expenses] Update Expense', props<{ params: any }>());
export const updateExpenseComplete = createAction('[Expenses] Update Expense Complete', props<{ data: any }>());

export const destroyExpense = createAction('[Expenses] Destroy Expense', props<{ params: any }>());
export const destroyExpenseComplete = createAction('[Expenses] Destroy Expense Complete', props<{ data: any }>());

export const getAllExpensesBySearch = createAction('[Expenses] Get All Expenses By Search', props<{ params: any }>());
export const getAllExpensesBySearchComplete = createAction('[Expenses] Get All Expenses By Search Complete', props<{ data: any }>());

export const getExpensePdf = createAction('[Expenses] Get Expense Pdf', props<{ params: any }>());
export const getExpensePdfComplete = createAction('[Expenses] Get Expense Pdf Complete', props<{ data: any }>());

export const getExpenseExportExcel = createAction('[Expense] Get Expense Export Excel', props<{ filters: any}>());
export const getExpenseExportExcelComplete = createAction('[Expense] Get Expense Export Excel Complete', props<{ data: any }>());