import {Action, createReducer, on} from '@ngrx/store';

import * as quotationsActions from './quotations.actions';
import {QuotationModel} from '../models/quotation.model';
import {GeneralUtil} from '../../common/utils/general.util';
import {FilterModel} from '../../common/models/filter.model';
import {DataWithFilter} from '../../common/interfaces/data-with-filter';

export class QuotationState {
    quotation: QuotationModel;
    quotations: DataWithFilter<QuotationModel>;

    constructor() {
        this.quotations = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _quotationsReducer = createReducer(
    new QuotationState(),
    on(quotationsActions.filterAllQuotations, (state, {filter}) => ({
        ...state,
        quotations: GeneralUtil.setWithFilter(filter, state.quotations.value, state.quotations.total)
    })),
    on(quotationsActions.filterAllQuotationsComplete, (state, {data}) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = {...state.quotations.filter};
        return {
            ...state,
            quotations: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(quotationsActions.saveQuotation, (state, {params}) => {
        return {
            ...state,
            quotation: params
        };
    })
);

export function quotationsReducer(state: QuotationState | undefined, action: Action) {
    return _quotationsReducer(state, action);
}
