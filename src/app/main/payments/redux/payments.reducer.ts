import { Action, createReducer, on } from '@ngrx/store';

import * as paymentsActions from '../../payments/redux/payments.actions';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { FilterModel } from '../../common/models/filter.model';
import { GeneralUtil } from '../../common/utils/general.util';
import { PaymentModel } from '../models/payment.model';

export class PaymentState {
    payments: DataWithFilter<PaymentModel>;
    paymentsContract: DataWithFilter<PaymentModel>;

    constructor() {
        this.payments = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };

        this.paymentsContract = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _paymentsReducer = createReducer(
    new PaymentState(),
    on(paymentsActions.filterAllPayments, (state, { filter }) => ({
        ...state,
        payments: GeneralUtil.setWithFilter(filter, state.payments.value, state.payments.total)
    })),
    on(paymentsActions.filterAllPaymentsComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.payments.filter };
        return {
            ...state,
            payments: GeneralUtil.setWithFilter(newFilter, newArray, total)
        }
    }),
    on(paymentsActions.filterAllPaymentsContract, (state, { filter }) => ({
        ...state,
        paymentsContract: GeneralUtil.setWithFilter(filter, state.paymentsContract.value, state.paymentsContract.total)
    })),
    on(paymentsActions.filterAllPaymentsContractComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.paymentsContract.filter };
        return {
            ...state,
            paymentsContract: GeneralUtil.setWithFilter(newFilter, newArray, total)
        }
    })
);

export function paymentsReducer(state: PaymentState | undefined, action: Action) {
    return _paymentsReducer(state, action);
}
