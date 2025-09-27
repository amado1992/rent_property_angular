import {createAction, props} from '@ngrx/store';

import { FilterModel } from '../../common/models/filter.model';

export const filterAllUnits = createAction('[Units] Filter All Units', props<{ filter: FilterModel }>());
export const filterAllUnitsComplete = createAction('[Units] Filter All Units Complete', props<{ data: any }>());

export const addNewUnit = createAction('[Units] Add New Unit', props<{ params: any }>());
export const addNewUnitComplete = createAction('[Units] Add New Unit Complete', props<{ data: any }>());

export const saveUnit = createAction('[Units] Save Unit', props<{ params: any }>());
export const saveUnitComplete = createAction('[Units] Save Unit Complete', props<{ data: any }>());

export const updateUnit = createAction('[Units] Update Unit', props<{ params: any }>());
export const updateUnitComplete = createAction('[Units] Update Unit Complete', props<{ data: any }>());

export const destroyUnit = createAction('[Units] Destroy Unit', props<{ params: any }>());
export const destroyUnitComplete = createAction('[Units] Destroy Unit Complete', props<{ data: any }>());

export const getUnitsExportExcel = createAction('[Units] Get Units Export Excel', props<{ filters: any}>());
export const getUnitsExportExcelComplete = createAction('[Units] Get Units Export Excel Complete', props<{ data: any }>());

export const getAllTypesUnitBySearch = createAction('[Units] Get All Units By Search', props<{ params: any }>());
export const getAllTypesUnitBySearchComplete = createAction('[Units] Get All Units By Search Complete', props<{ data: any }>());