import {createAction, props} from '@ngrx/store';

import {FilterModel} from '../../common/models/filter.model';

export const filterAllRemissions = createAction('[Remissions] Filter All Remissions', props<{ filter: FilterModel }>());
export const filterAllRemissionsComplete = createAction('[Remissions] Filter All Remissions Complete', props<{ data: any }>());
export const addProductsOfList = createAction('[Remissions] Add Products Of List', props<{ params: any }>());
export const addProductsOfListComplete = createAction('[Remissions] Add Products Of List Complete', props<{ data: any }>());
export const addNewRemission = createAction('[Remissions] Add New Remission', props<{ params: any }>());
export const addNewRemissionComplete = createAction('[Remissions] Add New Remission Complete', props<{ data: any }>());
export const saveRemission = createAction('[Remissions] Save Remission', props<{ params: any }>());
export const saveRemissionComplete = createAction('[Remissions] Save Remission Complete', props<{ data: any }>());
export const updateRemission = createAction('[Remissions] Update Remission', props<{ params: any }>());
export const updateRemissionComplete = createAction('[Remissions] Update Remission Complete', props<{ data: any }>());
export const destroyRemission = createAction('[Remissions] Destroy Remission', props<{ params: any }>());
export const destroyRemissionComplete = createAction('[Remissions] Destroy Remission Complete', props<{ data: any }>());
export const getRemissionFile = createAction('[Remissions] Get Remission File', props<{ params: any }>());
export const getRemissionFileComplete = createAction('[Remissions] Get Remission File Complete', props<{ data: any }>());
