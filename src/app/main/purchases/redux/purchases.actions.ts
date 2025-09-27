import {createAction, props} from '@ngrx/store';

import {Filter, FilterModel} from '../../common/models/filter.model';

export const filterAllPurchases = createAction('[Purchases] Filter All Purchases', props<{ filter: FilterModel }>());
export const filterAllPurchasesComplete = createAction('[Purchases] Filter All Purchases Complete', props<{ data: any }>());
export const addNewPurchase = createAction('[Purchases] Add New Purchase', props<{ params: any }>());
export const addNewPurchaseComplete = createAction('[Purchases] Add New Purchase Complete', props<{ data: any }>());
export const savePurchase = createAction('[Purchases] Save Purchase', props<{ params: any }>());
export const savePurchaseComplete = createAction('[Purchases] Save Purchase Complete', props<{ data: any }>());
export const updatePurchase = createAction('[Purchases] Update Purchase', props<{ params: any }>());
export const updatePurchaseComplete = createAction('[Purchases] Update Purchase Complete', props<{ data: any }>());
export const destroyPurchase = createAction('[Purchases] Destroy Purchase', props<{ params: any }>());
export const destroyPurchaseComplete = createAction('[Purchases] Destroy Purchase Complete', props<{ data: any }>());
export const sendPurchaseToReception = createAction('[Purchases] Send Purchase to Reception', props<{ params: any }>());
export const sendPurchaseToReceptionComplete = createAction('[Purchases] Send Purchase to Reception Complete', props<{ data: any }>());
export const markPurchaseAsPaid = createAction('[Purchases] Mark Purchase as Paid', props<{ params: any }>());
export const markPurchaseAsPaidComplete = createAction('[Purchases] Mark Purchase as Paid Complete', props<{ data: any }>());
export const markPurchaseAsCancelled = createAction('[Purchases] Mark Purchase as Cancelled', props<{ params: any }>());
export const markPurchaseAsCancelledComplete = createAction('[Purchases] Mark Purchase as Cancelled Complete', props<{ data: any }>());
export const getPurchaseFile = createAction('[Purchases] Get Purchase File', props<{ params: any }>());
export const getPurchaseFileComplete = createAction('[Purchases] Get Purchase File Complete', props<{ data: any }>());
export const getPurchasesExportExcel = createAction('[Purchases] Get Purchases Export Excel', props<{ filters: Filter[] }>());
export const getPurchasesExportExcelComplete = createAction('[Purchases] Get Purchases Export Excel Complete', props<{ data: any }>());

export const filterAllReceptions = createAction('[Purchases] Filter All Receptions', props<{ filter: FilterModel }>());
export const filterAllReceptionsComplete = createAction('[Purchases] Filter All Receptions Complete', props<{ data: any }>());
export const saveReception = createAction('[Purchases] Save Reception', props<{ params: any }>());
export const saveReceptionComplete = createAction('[Purchases] Save Reception Complete', props<{ data: any }>());
export const updateReception = createAction('[Purchases] Update Reception', props<{ params: any }>());
export const updateReceptionComplete = createAction('[Purchases] Update Reception Complete', props<{ data: any }>());
export const markReceptionAsReceived = createAction('[Purchases] Mark Reception as Received', props<{ params: any }>());
export const markReceptionAsReceivedComplete = createAction('[Purchases] Mark Reception as Received Complete', props<{ data: any }>());
export const getReceptionFile = createAction('[Purchases] Get Reception File', props<{ params: any }>());
export const getReceptionFileComplete = createAction('[Purchases] Get Reception File Complete', props<{ data: any }>());
