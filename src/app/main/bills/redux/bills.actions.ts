import {createAction, props} from '@ngrx/store';

import {FilterModel} from '../../common/models/filter.model';

export const getAllBills = createAction('[Bills] Get All Bills');
export const getAllBillsComplete = createAction('[Bills] Get All Bills Complete', props<{ data: any }>());
export const filterAllBills = createAction('[Bills] Filter All Bills', props<{ filter: FilterModel }>());
export const filterAllBillsComplete = createAction('[Bills] Filter All Bills Complete', props<{ data: any }>());
export const addNewBill = createAction('[Bills] Add New Bill', props<{ params: any }>());
export const addNewBillComplete = createAction('[Bills] Add New Bill Complete', props<{ data: any }>());
export const updateBill = createAction('[Bills] Update Bill', props<{ params: any }>());
export const updateBillComplete = createAction('[Bills] Update Bill Complete', props<{ data: any }>());
export const destroyBill = createAction('[Bills] Destroy Bill', props<{ params: any }>());
export const destroyBillComplete = createAction('[Bills] Destroy Bill Complete', props<{ data: any }>());
