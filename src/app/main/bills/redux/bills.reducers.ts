import {Action, createReducer, on} from '@ngrx/store';

import {BillModel} from '../models/bill.model';
import * as billsActions from './bills.actions';
import {FilterModel} from '../../common/models/filter.model';
import {GeneralUtil} from '../../common/utils/general.util';
import {DataWithFilter} from '../../common/interfaces/data-with-filter';

export class BillState {
    bills: DataWithFilter<BillModel>;

    constructor() {
        this.bills = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _billsReducer = createReducer(
    new BillState(),
    on(billsActions.filterAllBills, (state, {filter}) => ({
        ...state,
        bills: GeneralUtil.setWithFilter(filter, state.bills.value, state.bills.total)
    })),
    on(billsActions.filterAllBillsComplete, (state, {data}) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = {...state.bills.filter};
        return {
            ...state,
            bills: GeneralUtil.setWithFilter(newFilter, newArray, total)
        }
    })
);

export function billsReducer(state: BillState | undefined, action: Action) {
    return _billsReducer(state, action);
}
