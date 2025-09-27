import {createAction, props} from '@ngrx/store';

import {FilterModel} from '../../common/models/filter.model';

export const getAllAnnexes = createAction('[Annexes] Get All Annexes');
export const getAllAnnexesComplete = createAction('[Annexes] Get All Annexes Complete', props<{ data: any }>());

export const filterAllAnnexes = createAction('[Annexes] Filter All Annexes', props<{ filter: FilterModel }>());
export const filterAllAnnexesComplete = createAction('[Annexes] Filter All Annexes Complete', props<{ data: any }>());

export const addNewAnnex = createAction('[Annexes] Add New Annex', props<{ params: any }>());
export const addNewAnnexComplete = createAction('[Annexes] Add New Annex Complete', props<{ data: any }>());

export const updateAnnex = createAction('[Annexes] Update Annex', props<{ params: any }>());
export const updateAnnexComplete = createAction('[Annexes] Update Annex Complete', props<{ data: any }>());

export const destroyAnnex = createAction('[Annexes] Destroy Annex', props<{ params: any }>());
export const destroyAnnexComplete = createAction('[Annexes] Destroy Annex Complete', props<{ data: any }>());

export const getAllAnnexesBySearch = createAction('[Annexes] Get All Annexes By Search', props<{ params: any }>());
export const getAllAnnexesBySearchComplete = createAction('[Annexes] Get All Annexes By Search Complete', props<{ data: any }>());

export const getAnnexPdf = createAction('[Annexes] Get Annex Pdf', props<{ params: any }>());
export const getAnnexPdfComplete = createAction('[Annexes] Get Annex Pdf Complete', props<{ data: any }>());

export const getAnnexesExportExcel = createAction('[Annexes] Get Annexes Export Excel', props<{ filters: any}>());
export const getAnnexesExportExcelComplete = createAction('[Annexes] Get Annexes Export Excel Complete', props<{ data: any }>());

export const saveAnnex = createAction('[Annexs] Save Annex', props<{ params: any }>());
export const saveAnnexComplete = createAction('[Annexs] Save Annex Complete', props<{ data: any }>());