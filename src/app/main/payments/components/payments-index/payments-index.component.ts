import { Component, Input, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode, SortType } from '@swimlane/ngx-datatable';
import { NgbCalendar, NgbDate, NgbDateParserFormatter, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import { PageModel } from '../../../common/models/page.model';
import { Filter, FilterModel } from '../../../common/models/filter.model';
import { AppState } from '../../../common/redux/general.reducers';
import * as paymentsActions from '../../redux/payments.actions';
import { MessageService } from '../../../common/services/message.service';
import { PermissionService } from '../../../common/services/permission.service';
import { PaymentsNewComponent } from '../payments-new/payments-new.component';
import { PaymentsUpdateComponent } from '../payments-update/payments-update.component';
import { PaymentModel } from '../../models/payment.model';
import { SimpleModel } from '../../../common/models/simple.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import * as List from '../../../common/utils/list.const';

@Component({
    selector: 'app-payments-index',
    templateUrl: './payments-index.component.html',
    styleUrls: ['./payments-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PaymentsIndexComponent implements OnInit, OnDestroy {

    public rows = [];
    public ColumnMode = ColumnMode;
    public SortType = SortType;

    _collapseStatus = true;

    _filterForm: FormGroup;
    _filterSearch: FormGroup;
    _pageModel: PageModel;
    _filterModel: FilterModel;
    _searchFilter: boolean;

    _categories: SimpleModel[];

    _permissions = {
        'read': 'payment.payments.read',
        'create': 'payment.payments.create',
        'update': 'payment.payments.update',
        'destroy': 'payment.payments.destroy'
    };

    _permissions_values = {
        read: true,
        create: true,
        update: true,
        destroy: true
    };

    // Configuración de estados
    statusConfig = {
        EXPIRES: {
            text: 'Vencido',
            icon: 'assets/images/icons/system/configuration/icon_vencido.svg',
            color: '#ff3d71', // Rojo
            id: 'EXPIRES',
            width: 24,
            height: 24
        },
        PAID: {
            text: 'Pagado',
            icon: 'assets/images/icons/system/configuration/icon_pagado2.svg',
            color: '#00d68f', // Verde
            id: 'PAID',
            width: 20,
            height: 20
        },
        PENDING: {
            text: 'Pendiente',
            icon: 'assets/images/icons/system/configuration/icon_pendiente.svg',
            color: '#ffaa00', // Amarillo
            id: 'PENDING',
            width: 24,
            height: 24
        },
        CANCELED: {
            text: 'Cancelado',
            icon: 'assets/images/icons/system/configuration/icon_cancelado.svg',
            color: '#8f9bb3', // Gris
            id: 'CANCELED',
            width: 24,
            height: 24
        },
        PROJECTION: {
            text: 'Proyección',
            icon: 'assets/images/icons/system/configuration/icon_projection.svg',
            color: '#00d68f', // Verde
            id: 'PROJECTION',
            width: 24,
            height: 24
        }
    };

    private _subscription = new Subscription();

    feather: any; // Declaración temporal

    _loadingContract = false;
    contracts: ContractModel[];

    @Input() contractId: number = 0;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    public hoveredDate: NgbDate | null = null;
    public fromDate: NgbDate | null;
    public toDate: NgbDate | null;
    readonly DELIMITER_DB = '-';
    loading: boolean = false;

    loadingExcel: boolean = false;
    payments: any = List.PAYMENT;
    companies: any[] = [];

    status: any[] = [];

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _modalService: NgbModal,
        private _messageService: MessageService,
        private _permissionService: PermissionService,
        private calendar: NgbCalendar,
        public formatter: NgbDateParserFormatter) {

        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._permissions_values = this._permissionService.checkPermissionValues(this._permissions);
        this.onSearchFilter = debounce(this.onSearchFilter, 500);
        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllContractsBySearch("");
        this.listeningActions();
        this.initializeFilter();
        this.filterAll();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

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
        this._filterSearch.reset();
        this.toDate = null;
        this.fromDate = null;
        this.loadingExcel = false;
        this.filterAll();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onModalNewPaymentOpen() {
        const modalRef = this._modalService.open(PaymentsNewComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        });

        modalRef.componentInstance.contractId = this.contractId;
    }

    onModalUpdatePaymentOpen(event, payment: PaymentModel) {
        const modalRef = this._modalService.open(PaymentsUpdateComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        });

        modalRef.componentInstance.payment = payment;
        modalRef.componentInstance.contractId = this.contractId;
        modalRef.result.then();
    }

    onDestroy(Payment: PaymentModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Está seguro de eliminar este pago?', 'Eliminar pago')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: Payment.id
                    };
                    this._store.dispatch(paymentsActions.destroyPayment({ params: params }));
                }
            }
        );
    }

    listeningActions(): void {
        this._subscription.add(this._store.subscribe(state => {
            if (state.auth.auth) {
                this.companies = state.auth.companies;
                this.status = state.auth.mode;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.addNewPaymentComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.updatePaymentComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.destroyPaymentComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.getPaymentPdfComplete))
                .subscribe((pdfBlob: any) => {
                    const downloadUrl = window.URL.createObjectURL(pdfBlob.data);
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.download = 'Pago.pdf';
                    link.click();

                    window.URL.revokeObjectURL(downloadUrl);
                },
                    (error) => {
                        console.error('Error al descargar el PDF:', error);
                    })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.getAllContractsBySearchComplete))
                .subscribe(response => {
                    this.contracts = response.data.data;
                    this._loadingContract = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.getExportExcelPaymentsContractComplete))
                .subscribe(response => {
                    window.open(response.data.data);

                    this.loadingExcel = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.filterAllPaymentsContractComplete))
                .subscribe(response => {
                    this.rows = response.data.data.data
                    this._pageModel.count = response.data.data.total;
                    this.loading = false;
                })
        );
    }

    initializeFilter(): void {
        const contract_id = this.contractId == 0 ? null : this.contractId;
        this._filterForm = new FormGroup({
            'contracts_id': new FormControl(contract_id),
            'companies_id': new FormControl(),
            'view_design': new FormControl(),
            'mode_id': new FormControl()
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
                direction: this._pageModel.orderDir,
                contractId: this.contractId
            },
            filters: this.getFilter()
        };
        if (this._pageModel.offset > 0) {
            this._filterModel.search.page = this._pageModel.offset + 1;
        }

        this.loading = true;

        this._store.dispatch(paymentsActions.filterAllPaymentsContract({ filter: this._filterModel }));
    }

    getFilter(): Filter[] {
        const filters = [];

        if (!this._searchFilter) {
            if (this.fromDate) {
                filters.push({ attribute: 'paid_date', operator: '>=', value: this.formatForDB(this.fromDate) });
            }
            if (this.toDate) {
                const toDateDB = this.calendar.getNext(this.toDate, 'd', 1);
                filters.push({ attribute: 'paid_date', operator: '<', value: this.formatForDB(toDateDB) });
            }
        }

        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'mode_id':
                        case 'view_design':
                        case 'companies_id':
                        case 'contracts_id': {
                            filters.push({ attribute: key, operator: '=', value: value });
                            break;
                        }
                    }
                }
            }
        } else {
            if (this._filterSearch.value.search && this._filterSearch.value.search !== '') {
                filters.push({ attribute: 'search', operator: 'like', value: this._filterSearch.value.search.trim() });
            }
        }
        return filters;
    }

    getPaymentPdf(id) {

        var params = {
            paymentId: id,
            name: "Pago"
        }

        this._store.dispatch(paymentsActions.getPaymentPdf({ params }));
    }

    getAllContractsBySearch(event) {
        this._loadingContract = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(contractsActions.getAllContractsBySearch({ params: params }));
    }

    public formatForDB(date: NgbDateStruct | null) {
        return date ? date.year + this.DELIMITER_DB + (date.month < 10 ? '0' : '') + date.month + this.DELIMITER_DB + (date.day < 10 ? '0' : '') + date.day : '';
    }

    onDateSelection(date: NgbDate) {
        if (!this.fromDate && !this.toDate) {
            this.fromDate = date;
        } else if (this.fromDate && !this.toDate && date && date.after(this.fromDate)) {
            this.toDate = date;
        } else {
            this.toDate = null;
            this.fromDate = date;
        }
    }

    isHovered(date: NgbDate) {
        return (
            this.fromDate && !this.toDate && this.hoveredDate && date.after(this.fromDate) && date.before(this.hoveredDate)
        );
    }

    isInside(date: NgbDate) {
        return this.toDate && date.after(this.fromDate) && date.before(this.toDate);
    }

    isRange(date: NgbDate) {
        return (
            date.equals(this.fromDate) ||
            (this.toDate && date.equals(this.toDate)) ||
            this.isInside(date) ||
            this.isHovered(date)
        );
    }

    onExportExcel() {
        if (this._filterForm.get('view_design').value == null || this._filterForm.get('view_design').value == undefined) {
            Swal.fire(this._messageService.BuildError('Seleccione el excel.', 'Excel'));
            return;
        }

        if (this.rows.length > 0) {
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

            this.loadingExcel = true;
            this._store.dispatch(paymentsActions.getExportExcelPaymentsContract({ filter: this._filterModel }));
        } else {
            Swal.fire(this._messageService.BuildError('No se puede exportar el excel, debido a que no existen elementos.'));
        }
    }
}
