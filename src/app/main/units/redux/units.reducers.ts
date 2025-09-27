import { Action, createReducer, on } from '@ngrx/store';

import * as unitsActions from './units.actions';
import { GeneralUtil } from '../../common/utils/general.util';
import { FilterModel } from '../../common/models/filter.model';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { UnitModel } from '../models/unit.model';

export class UnitsState {
    unit: UnitModel;
    units: DataWithFilter<UnitModel>;

    constructor() {
        this.units = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _unitsReducer = createReducer(
    new UnitsState(),
    on(unitsActions.filterAllUnits, (state, { filter }) => ({
        ...state,
        units: GeneralUtil.setWithFilter(filter, state.units.value, state.units.total)
    })),
    on(unitsActions.filterAllUnitsComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.units.filter };
        return {
            ...state,
            units: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(unitsActions.saveUnit, (state, { params }) => {
        return {
            ...state,
            unit: params
        };
    })
);

export function unitsReducer(state: UnitsState | undefined, action: Action) {
    return _unitsReducer(state, action);
}
