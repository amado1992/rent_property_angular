import {createAction, props} from '@ngrx/store';

import { FilterModel } from '../../common/models/filter.model';

export const filterAllProperties = createAction('[Properties] Filter All Properties', props<{ filter: FilterModel }>());
export const filterAllPropertiesComplete = createAction('[Properties] Filter All Properties Complete', props<{ data: any }>());

export const addNewProperty = createAction('[Properties] Add New Property', props<{ params: any }>());
export const addNewPropertyComplete = createAction('[Properties] Add New Property Complete', props<{ data: any }>());

export const saveProperty = createAction('[Properties] Save Property', props<{ params: any }>());
export const savePropertyComplete = createAction('[Properties] Save Property Complete', props<{ data: any }>());

export const updateProperty = createAction('[Properties] Update Property', props<{ params: any }>());
export const updatePropertyComplete = createAction('[Properties] Update Property Complete', props<{ data: any }>());

export const destroyProperty = createAction('[Properties] Destroy Property', props<{ params: any }>());
export const destroyPropertyComplete = createAction('[Properties] Destroy Property Complete', props<{ data: any }>());

export const getPropertiesExportExcel = createAction('[Properties] Get Properties Export Excel', props<{ filters: any}>());
export const getPropertiesExportExcelComplete = createAction('[Properties] Get Properties Export Excel Complete', props<{ data: any }>());

export const getAllTypesPropertyBySearch = createAction('[Properties] Get All Types Propertie By Search', props<{ params: any }>());
export const getAllTypesPropertyBySearchComplete = createAction('[Properties] Get All Types Propertie By Search Complete', props<{ data: any }>());

export const getAllPropertiesBySearch = createAction('[Properties] Get All Properties By Search', props<{ params: any }>());
export const getAllPropertiesBySearchComplete = createAction('[Properties] Get All Properties By Search Complete', props<{ data: any }>());