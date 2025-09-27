import { Action, createReducer, on } from '@ngrx/store';

import * as annexesActions from '../../company-annexes/redux/company-annexes.actions';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { FilterModel } from '../../common/models/filter.model';
import { GeneralUtil } from '../../common/utils/general.util';
import { AnnexModel } from '../models/company-annex.model';

export class AnnexState {
    annexes: DataWithFilter<AnnexModel>;
    annex: AnnexModel;

    constructor() {
        this.annexes = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };

        this.annex = new AnnexModel();
    }
}

const _annexesReducer = createReducer(
    new AnnexState(),
    on(annexesActions.filterAllAnnexes, (state, { filter }) => ({
        ...state,
        annexes: GeneralUtil.setWithFilter(filter, state.annexes.value, state.annexes.total)
    })),
    on(annexesActions.filterAllAnnexesComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.annexes.filter };
        return {
            ...state,
            annexes: GeneralUtil.setWithFilter(newFilter, newArray, total)
        }
    }),
    on(annexesActions.saveAnnex, (state, { params }) => {
            return {
                ...state,
                annex: params
            };
        })
);

export function annexesReducer(state: AnnexState | undefined, action: Action) {
    return _annexesReducer(state ?? new AnnexState(), action);
}
