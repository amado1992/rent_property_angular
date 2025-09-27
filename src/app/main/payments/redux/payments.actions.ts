import {createAction, props} from '@ngrx/store';

import {FilterModel} from '../../common/models/filter.model';

export const getAllPayments = createAction('[Payments] Get All Payments');
export const getAllPaymentsComplete = createAction('[Payments] Get All Payments Complete', props<{ data: any }>());

export const filterAllPayments = createAction('[Payments] Filter All Payments', props<{ filter: FilterModel }>());
export const filterAllPaymentsComplete = createAction('[Payments] Filter All Payments Complete', props<{ data: any }>());

export const addNewPayment = createAction('[Payments] Add New Payment', props<{ params: any }>());
export const addNewPaymentComplete = createAction('[Payments] Add New Payment Complete', props<{ data: any }>());

export const updatePayment = createAction('[Payments] Update Payment', props<{ params: any }>());
export const updatePaymentComplete = createAction('[Payments] Update Payment Complete', props<{ data: any }>());

export const destroyPayment = createAction('[Payments] Destroy Payment', props<{ params: any }>());
export const destroyPaymentComplete = createAction('[Payments] Destroy Payment Complete', props<{ data: any }>());

export const getAllPaymentsBySearch = createAction('[Payments] Get All Payments By Search', props<{ params: any }>());
export const getAllPaymentsBySearchComplete = createAction('[Payments] Get All Payments By Search Complete', props<{ data: any }>());

export const getPaymentPdf = createAction('[Payments] Get Payment Pdf', props<{ params: any }>());
export const getPaymentPdfComplete = createAction('[Payments] Get Payment Pdf Complete', props<{ data: any }>());

export const getExportExcelPayments = createAction('[Payments] Export Excel Payments', props<{ filter: FilterModel }>());
export const getExportExcelPaymentsComplete = createAction('[Payments] ExportExcel Payments Complete', props<{ data: any }>());

export const filterAllPaymentsContract = createAction('[Payments] Filter All Payments Contract', props<{ filter: FilterModel }>());
export const filterAllPaymentsContractComplete = createAction('[Payments] Filter All Payments Contract Complete', props<{ data: any }>());

export const getExportExcelPaymentsContract = createAction('[Payments] Export Excel Payments Contract', props<{ filter: FilterModel }>());
export const getExportExcelPaymentsContractComplete = createAction('[Payments] ExportExcel Payments Contract Complete', props<{ data: any }>());