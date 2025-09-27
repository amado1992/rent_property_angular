import { Action, createReducer, on } from '@ngrx/store';

import * as proprietorsActions from './proprietors.actions';
import { GeneralUtil } from '../../common/utils/general.util';
import { FilterModel } from '../../common/models/filter.model';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { ProprietaryModel } from '../models/proprietary.model';

export class ProprietorsState {
    proprietary: ProprietaryModel;
    proprietors: DataWithFilter<ProprietaryModel>;

    constructor() {
        this.proprietors = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _proprietorsReducer = createReducer(
    new ProprietorsState(),
    on(proprietorsActions.filterAllProprietors, (state, { filter }) => ({
        ...state,
        proprietors: GeneralUtil.setWithFilter(filter, state.proprietors.value, state.proprietors.total)
    })),
    on(proprietorsActions.filterAllProprietorsComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.proprietors.filter };
        return {
            ...state,
            proprietors: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(proprietorsActions.saveProprietary, (state, { params }) => {
        return {
            ...state,
            proprietary: params
        };
    })
);

export function ProprietorsReducer(state: ProprietorsState | undefined, action: Action) {
    return _proprietorsReducer(state, action);
}
