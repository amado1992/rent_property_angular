import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {DatatableComponent, ColumnMode, SortType} from '@swimlane/ngx-datatable';
import {FormControl, FormGroup} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import {debounce} from 'lodash';
import Swal from 'sweetalert2';

import {PageModel} from '../../../common/models/page.model';
import {QuotationModel} from '../../models/quotation.model';
import {SimpleModel} from '../../../common/models/simple.model';
import {AppState} from '../../../common/redux/general.reducers';
import {MessageService} from '../../../common/services/message.service';
import {Filter, FilterModel} from '../../../common/models/filter.model';
//import * as invoicesActions from '../../../invoices/redux/invoices.actions';
import {PermissionService} from '../../../common/services/permission.service';
import * as quotationsActions from '../../../quotations/redux/quotations.actions';

@Component({
    selector: 'app-quotations-index',
    templateUrl: './quotations-index.component.html',
    styleUrls: ['./quotations-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class QuotationsIndexComponent implements OnInit, OnDestroy {

    public rows = [];
    public selectedOption = 10;
    public ColumnMode = ColumnMode;
    public SortType = SortType;

    _collapseStatus = true;

    _filterForm: FormGroup;
    _filterSearch: FormGroup;
    _pageModel: PageModel;
    _filterModel: FilterModel;
    _searchFilter: boolean;
    _quotation_status: SimpleModel[];

    _permissions = {
        'read': 'quotation.quotations.read',
        'create': 'quotation.quotations.create',
        'update': 'quotation.quotations.update',
        'destroy': 'quotation.quotations.destroy'
    };

    _permissions_values = {
        read: true,
        create: true,
        update: true,
        destroy: true
    };

    private _subscription = new Subscription();

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _messageService: MessageService,
                private _router: Router,
                private _permissionService: PermissionService) {
        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._permissions_values = this._permissionService.checkPermissionValues(this._permissions);
        this.onSearchFilter = debounce(this.onSearchFilter, 500);
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeFilter();
        this.filterAll();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    getRowClass = (row) => {
        return {
            'stamp-status-cancel': row.status === 'CANCELADA'
        };
    };

    onPageCallback(pageInfo: { count?: number, pageSize?: number, limit?: number, offset?: number }): void {
        this._pageModel.offset = pageInfo.offset;
        this.filterAll();
    }

    onSortCallback(sortInfo: { sorts: { dir: string, prop: string }[], column: {}, prevValue: string, newValue: string }): void {
        this._pageModel.orderDir = sortInfo.sorts[0].dir;
        this._pageModel.orderBy = sortInfo.sorts[0].prop;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onChangeLimit(event): void {
        this._pageModel.limit = event;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onCollapse() {
        this._collapseStatus = !this._collapseStatus;
    }

    onFilterAll(): void {
        this._filterSearch.reset();
        this._searchFilter = false;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onClean(): void {
        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._filterModel = {
            search: {},
            filters: []
        };
        this._filterForm.reset();
        this._filterForm.get('status').setValue('');
        this._filterSearch.reset();
        this.filterAll();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._filterForm.get('status').setValue('');
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onExportExcel() {
        const filters = this.getFilter();
        this._store.dispatch(quotationsActions.getQuotationsExportExcel({filters: filters}));
    }

    onUpdateQuotation(event, quotation: QuotationModel) {
        this._store.dispatch(quotationsActions.saveQuotation({params: quotation}));
        this._router.navigate(['/quotations/update']).then();
    }

    onDestroy(quotation: QuotationModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de eliminar esta cotización?', 'Eliminar Cotización')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: quotation.id
                    };
                    this._store.dispatch(quotationsActions.destroyQuotation({params: params}));
                }
            }
        );
    }

    onSendToPurchase(quotation: QuotationModel) {
        if (quotation.customer.rfc == 'RFC') {
            Swal.fire(this._messageService.BuildError('Debe actualizar los datos del cliente para poder enviar a Compra.'));
            return;
        }
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de enviar a Compra?', 'Enviar Cotización')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: quotation.id
                    };
                    this._store.dispatch(quotationsActions.sendQuotationToPurchase({params: params}));
                }
            }
        );
    }

    onSendToInvoice(quotation: QuotationModel) {
        if (quotation.customer.rfc == 'RFC') {
            Swal.fire(this._messageService.BuildError('Debe actualizar los datos del cliente para poder enviar a Facturación.'));
            return;
        }
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de enviar a Facturación?', 'Enviar Cotización')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: quotation.id
                    };
                    this._store.dispatch(quotationsActions.sendQuotationToInvoice({params: params}));
                }
            }
        );
    }

    onSendToInvoiceForStamp(quotation: QuotationModel) {
        if (quotation.customer.rfc == 'RFC') {
            Swal.fire(this._messageService.BuildError('Debe actualizar los datos del cliente para poder enviar a Facturación y Timbrar.'));
            return;
        }
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de enviar a Facturación y Timbrar?', 'Enviar Cotización')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: quotation.id
                    };
                    this._store.dispatch(quotationsActions.sendQuotationToInvoiceForStamp({params: params}));
                }
            }
        );
    }

    onGetFile(quotation: QuotationModel) {
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.getQuotationFile({params: params}));
    }

    onGetFileWithOtherFormat(quotation: QuotationModel) {
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.getQuotationFileWithOtherFormat({params: params}));
    }

    onSendToEmail(quotation: QuotationModel) {
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.sendQuotationByEmail({params: params}));
    }

    listeningActions(): void {
        this._subscription.add(
            this._store.subscribe(state => {
                    this.rows = state.quotations.quotations.value;
                    this._pageModel.count = state.quotations.quotations.total;

                    if (state.auth.auth) {
                        this._quotation_status = state.auth.quotation_status;
                    }
                }
            )
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.destroyQuotationComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.getQuotationFileComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.getQuotationFileWithOtherFormatComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.getQuotationsExportExcelComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.sendQuotationByEmailComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.sendQuotationToPurchaseComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.sendQuotationToInvoiceComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        /*this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.sendQuotationToInvoiceForStampComplete))
                .subscribe(response => {
                    this._store.dispatch(invoicesActions.saveInvoice({params: response.data.data}));
                    this._router.navigate(['/invoices/update']).then();
                })
        );*/
    }

    initializeFilter(): void {
        this._filterForm = new FormGroup({
            'number': new FormControl(),
            'customer_reason_social': new FormControl(''),
            'status': new FormControl('')
        });
        this._filterSearch = new FormGroup({
            'search': new FormControl()
        });
    }

    filterAll(): void {
        this._filterModel = {
            search: {
                paginate: this._pageModel.limit,
                orderBy: this._pageModel.orderBy,
                direction: this._pageModel.orderDir
            },
            filters: this.getFilter()
        };
        if (this._pageModel.offset > 0) {
            this._filterModel.search.page = this._pageModel.offset + 1;
        }

        this._store.dispatch(quotationsActions.filterAllQuotations({filter: this._filterModel}));
    }

    getFilter(): Filter[] {
        const filters = [];
        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'number':
                        case 'customer_reason_social': {
                            filters.push({attribute: key, operator: 'like', value: value});
                            break;
                        }
                        case 'status': {
                            filters.push({attribute: key, operator: '=', value: value});
                            break;
                        }
                    }
                }
            }
        } else {
            if (this._filterSearch.value.search && this._filterSearch.value.search !== '') {
                filters.push({attribute: 'search', operator: 'like', value: this._filterSearch.value.search});
            }
        }
        return filters;
    }
}
