import {Action, createReducer, on} from '@ngrx/store';

import * as purchasesActions from './purchases.actions';
import {GeneralUtil} from '../../common/utils/general.util';
import {FilterModel} from '../../common/models/filter.model';
import {PurchaseModel, ReceptionModel} from '../models/purchase.model';
import {DataWithFilter} from '../../common/interfaces/data-with-filter';

export class PurchaseState {
    purchase: PurchaseModel;
    purchases: DataWithFilter<PurchaseModel>;
    reception: ReceptionModel;
    receptions: DataWithFilter<ReceptionModel>;

    constructor() {
        this.purchases = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
        this.receptions = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _purchasesReducer = createReducer(
    new PurchaseState(),
    on(purchasesActions.filterAllPurchases, (state, {filter}) => ({
        ...state,
        purchases: GeneralUtil.setWithFilter(filter, state.purchases.value, state.purchases.total)
    })),
    on(purchasesActions.filterAllPurchasesComplete, (state, {data}) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = {...state.purchases.filter};
        return {
            ...state,
            purchases: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(purchasesActions.savePurchase, (state, {params}) => {
        return {
            ...state,
            purchase: params
        };
    }),
    on(purchasesActions.filterAllReceptions, (state, {filter}) => ({
        ...state,
        receptions: GeneralUtil.setWithFilter(filter, state.receptions.value, state.receptions.total)
    })),
    on(purchasesActions.filterAllReceptionsComplete, (state, {data}) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = {...state.receptions.filter};
        return {
            ...state,
            receptions: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(purchasesActions.saveReception, (state, {params}) => {
        return {
            ...state,
            reception: params
        };
    })
);

export function purchasesReducer(state: PurchaseState | undefined, action: Action) {
    return _purchasesReducer(state, action);
}
