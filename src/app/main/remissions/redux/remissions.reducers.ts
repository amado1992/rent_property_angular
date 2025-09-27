import {Action, createReducer, on} from '@ngrx/store';

import * as remissionsActions from './remissions.actions';
import {RemissionModel} from '../models/remission.model';
import {GeneralUtil} from '../../common/utils/general.util';
import {FilterModel} from '../../common/models/filter.model';
import {DataWithFilter} from '../../common/interfaces/data-with-filter';
import {ProductModel} from '../../products/models/product.model';

export class RemissionState {
    productsList: ProductModel[];
    remission: RemissionModel;
    remissions: DataWithFilter<RemissionModel>;

    constructor() {
        this.remissions = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _remissionsReducer = createReducer(
    new RemissionState(),
    on(remissionsActions.filterAllRemissions, (state, {filter}) => ({
        ...state,
        remissions: GeneralUtil.setWithFilter(filter, state.remissions.value, state.remissions.total)
    })),
    on(remissionsActions.filterAllRemissionsComplete, (state, {data}) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = {...state.remissions.filter};
        return {
            ...state,
            remissions: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(remissionsActions.addProductsOfList, (state, {params}) => {
        return {
            ...state,
            productsList: params
        };
    }),
    on(remissionsActions.saveRemission, (state, {params}) => {
        return {
            ...state,
            remission: params
        };
    })
);

export function remissionsReducer(state: RemissionState | undefined, action: Action) {
    return _remissionsReducer(state, action);
}
