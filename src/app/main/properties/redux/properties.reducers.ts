import { Action, createReducer, on } from '@ngrx/store';

import * as propertiesActions from './properties.actions';
import { GeneralUtil } from '../../common/utils/general.util';
import { FilterModel } from '../../common/models/filter.model';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { PropertyModel } from '../models/property.model';

export class PropertiesState {
    property: PropertyModel;
    properties: DataWithFilter<PropertyModel>;

    constructor() {
        this.properties = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _propertiesReducer = createReducer(
    new PropertiesState(),
    on(propertiesActions.filterAllProperties, (state, { filter }) => ({
        ...state,
        properties: GeneralUtil.setWithFilter(filter, state.properties.value, state.properties.total)
    })),
    on(propertiesActions.filterAllPropertiesComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.properties.filter };
        return {
            ...state,
            properties: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(propertiesActions.saveProperty, (state, { params }) => {
        return {
            ...state,
            property: params
        };
    })
);

export function PropertiesReducer(state: PropertiesState | undefined, action: Action) {
    return _propertiesReducer(state, action);
}
