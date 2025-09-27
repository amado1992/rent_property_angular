import { Action, createReducer, on } from '@ngrx/store';

import * as contractsActions from './contracts.actions';
import { GeneralUtil } from '../../common/utils/general.util';
import { FilterModel } from '../../common/models/filter.model';
import { DataWithFilter } from '../../common/interfaces/data-with-filter';
import { ContractModel } from '../models/contract.model';

export class ContractsState {
    contract: ContractModel;
    contracts: DataWithFilter<ContractModel>;

    constructor() {
        this.contracts = {
            filter: new FilterModel(),
            value: [],
            total: 0
        };
    }
}

const _contractsReducer = createReducer(
    new ContractsState(),
    on(contractsActions.filterAllContracts, (state, { filter }) => ({
        ...state,
        contracts: GeneralUtil.setWithFilter(filter, state.contracts.value, state.contracts.total)
    })),
    on(contractsActions.filterAllContractsComplete, (state, { data }) => {
        const newArray = data.data.data;
        const total = data.data.total;
        const newFilter = { ...state.contracts.filter };
        return {
            ...state,
            contracts: GeneralUtil.setWithFilter(newFilter, newArray, total)
        };
    }),
    on(contractsActions.saveContract, (state, { params }) => {
        return {
            ...state,
            contract: params
        };
    })
);

export function contractsReducer(state: ContractsState | undefined, action: Action) {
    return _contractsReducer(state, action);
}
