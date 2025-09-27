import {createAction, props} from '@ngrx/store';

import { FilterModel } from '../../common/models/filter.model';

export const filterAllProprietors = createAction('[Proprietors] Filter All Proprietors', props<{ filter: FilterModel }>());
export const filterAllProprietorsComplete = createAction('[Proprietors] Filter All Proprietors Complete', props<{ data: any }>());

export const addNewProprietary = createAction('[Proprietors] Add New Proprietary', props<{ params: any }>());
export const addNewProprietaryComplete = createAction('[Proprietors] Add New Proprietary Complete', props<{ data: any }>());

export const saveProprietary = createAction('[Proprietors] Save Proprietary', props<{ params: any }>());
export const saveProprietaryComplete = createAction('[Proprietors] Save Proprietary Complete', props<{ data: any }>());

export const updateProprietary = createAction('[Proprietors] Update Proprietary', props<{ params: any }>());
export const updateProprietaryComplete = createAction('[Proprietors] Update Proprietary Complete', props<{ data: any }>());

export const destroyProprietary = createAction('[Proprietors] Destroy Proprietary', props<{ params: any }>());
export const destroyProprietaryComplete = createAction('[Proprietors] Destroy Proprietary Complete', props<{ data: any }>());

export const getProprietorsExportExcel = createAction('[Proprietors] Get Proprietors Export Excel', props<{ filters: any}>());
export const getProprietorsExportExcelComplete = createAction('[Proprietors] Get Proprietors Export Excel Complete', props<{ data: any }>());

export const getAllProprietorsBySearch = createAction('[Proprietors] Get All Proprietors By Search', props<{ params: any }>());
export const getAllProprietorsBySearchComplete = createAction('[Proprietors] Get All Proprietors By Search Complete', props<{ data: any }>());