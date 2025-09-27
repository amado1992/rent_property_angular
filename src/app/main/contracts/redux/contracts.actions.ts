import {createAction, props} from '@ngrx/store';

import { FilterModel } from '../../common/models/filter.model';

export const filterAllContracts = createAction('[Contracts] Filter All Contracts', props<{ filter: FilterModel }>());
export const filterAllContractsComplete = createAction('[Contracts] Filter All Contracts Complete', props<{ data: any }>());

export const addNewContract = createAction('[Contracts] Add New Contract', props<{ params: any }>());
export const addNewContractComplete = createAction('[Contracts] Add New Contract Complete', props<{ data: any }>());

export const saveContract = createAction('[Contracts] Save Contract', props<{ params: any }>());
export const saveContractComplete = createAction('[Contracts] Save Contract Complete', props<{ data: any }>());

export const updateContract = createAction('[Contracts] Update Contract', props<{ params: any }>());
export const updateContractComplete = createAction('[Contracts] Update Contract Complete', props<{ data: any }>());

export const destroyContract = createAction('[Contracts] Destroy Contract', props<{ params: any }>());
export const destroyContractComplete = createAction('[Contracts] Destroy Contract Complete', props<{ data: any }>());

export const getContractsExportExcel = createAction('[Contracts] Get Contracts Export Excel', props<{ filters: any}>());
export const getContractsExportExcelComplete = createAction('[Contracts] Get Contracts Export Excel Complete', props<{ data: any }>());

export const getTypesLeaseBySearch = createAction('[Contracts] Get All Types Propertie By Search', props<{ params: any }>());
export const getTypesLeaseBySearchComplete = createAction('[Contracts] Get All Types Propertie By Search Complete', props<{ data: any }>());

export const getAllContractsBySearch = createAction('[Contracts] Get All Contracts By Search', props<{ params: any }>());
export const getAllContractsBySearchComplete = createAction('[Contracts] Get All Contracts By Search Complete', props<{ data: any }>());

export const getContractPdf = createAction('[Contracts] Get Contract Pdf', props<{ params: any }>());
export const getContractPdfComplete = createAction('[Contracts] Get Contract Pdf Complete', props<{ data: any }>());