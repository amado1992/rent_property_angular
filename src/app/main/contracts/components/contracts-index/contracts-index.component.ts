import { NgbCalendar, NgbDate, NgbDateParserFormatter, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, HostListener, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode, SortType } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import { ContractModel } from '../../models/contract.model';
import { PageModel } from '../../../common/models/page.model';
import * as contractsActions from '../../redux/contracts.actions';
import { Filter, FilterModel } from '../../../common/models/filter.model';
import { AppState } from '../../../common/redux/general.reducers';
import { MessageService } from '../../../common/services/message.service';
import { PermissionService } from '../../../common/services/permission.service';
import { HttpParams } from '@angular/common/http';

@Component({
    selector: 'app-contracts-index',
    templateUrl: './contracts-index.component.html',
    styleUrls: ['./contracts-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ContractsIndexComponent implements OnInit, OnDestroy {

    public rows = [];
    public ColumnMode = ColumnMode;
    public SortType = SortType;

    _collapseStatus = true;

    _filterForm: FormGroup;
    _filterSearch: FormGroup;
    _pageModel: PageModel;
    _filterModel: FilterModel;
    _searchFilter: boolean;

    public hoveredDate: NgbDate | null = null;
    public fromDate: NgbDate | null;
    public toDate: NgbDate | null;
    readonly DELIMITER_DB = '-';

    _permissions = {
        'read': 'contract.contracts.read',
        'create': 'contract.contracts.create',
        'update': 'contract.contracts.update',
        'destroy': 'contract.contracts.destroy'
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

    public isMobileView: boolean = false;

    loadingPdf: boolean = false;

    // Configuración de estados
    statusConfig = {
        FINALIZED: {
            text: 'Finalizado',
            icon: 'assets/images/icons/system/configuration/icon_vencido.svg',
            color: '#ff3d71', // Rojo
            id: 'FINALIZED',
            width: 24,
            height: 24
        },
        ACTIVE: {
            text: 'Activo',
            icon: 'assets/images/icons/system/configuration/icon_pagado2.svg',
            color: '#00d68f', // Verde
            id: 'ACTIVE',
            width: 20,
            height: 20
        },
        PENDIENTE: {
            text: 'Pendiente',
            icon: 'assets/images/icons/system/configuration/icon_pendiente.svg',
            color: '#ffaa00', // Amarillo
            id: 'PENDIENTE',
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
        }
    };

    contract: ContractModel;
    loadingPdfMap = new Map<number, boolean>();
    rowId: number;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _modalService: NgbModal,
        private _messageService: MessageService,
        private _router: Router,
        private _permissionService: PermissionService,
        private calendar: NgbCalendar,
        public formatter: NgbDateParserFormatter) {
        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._permissions_values = this._permissionService.checkPermissionValues(this._permissions);
        this.onSearchFilter = debounce(this.onSearchFilter, 500);
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        this.checkViewport();
    }

    ngOnInit(): void {
        this.checkViewport();
        this.listeningActions();
        this.initializeFilter();
        this.filterAll();
    }

    checkViewport() {
        this.isMobileView = window.innerWidth <= 1280; // 1280px es el breakpoint común para tablets
    }

    isMobile() {
        return this.isMobileView;
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    getRowClass = (row) => {
        return {
            'stamp-status-cancel': row.stamp_status === 'CANCELADA'
        };
    };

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
        this.fromDate = null;
        this.toDate = null;
        this.filterAll();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onUpdate(contract: ContractModel) {
        this._store.dispatch(contractsActions.saveContract({ params: contract }));
        this._router.navigate(['/contracts/update']).then();
    }

    onDestroy(contract: ContractModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Está seguro de eliminar este contrato?', 'Eliminar Contrato')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: contract.id
                    };
                    this._store.dispatch(contractsActions.destroyContract({ params: params }));
                }
            }
        );
    }

    listeningActions(): void {
        this._subscription.add(
            this._store.subscribe(state => {
                this.rows = state.contractsStore.contracts.value;
                this._pageModel.count = state.contractsStore.contracts.total;
            }
            )
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.destroyContractComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.getContractsExportExcelComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.getContractPdfComplete))
                .subscribe((pdfBlob: any) => {
                    const downloadUrl = window.URL.createObjectURL(pdfBlob.data);
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.download = `Anexo ${this.contract.folio}.pdf`;
                    link.click();

                    window.URL.revokeObjectURL(downloadUrl);

                    this.loadingPdf = false;
                     this.loadingPdfMap.set(this.rowId, false); // Desactiva el loading al finalizar.
                },
                    (error) => {
                        console.error('Error al descargar el PDF:', error);
                        this.loadingPdf = false;
                    })
        );
    }

    initializeFilter(): void {
        this._filterForm = new FormGroup({
            'folio': new FormControl()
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

        this._store.dispatch(contractsActions.filterAllContracts({ filter: this._filterModel }));
    }

    getFilter(): Filter[] {
        const filters = [];

        if (this.fromDate) {
            filters.push({ attribute: 'lease_start_date', operator: '>=', value: this.formatForDB(this.fromDate) });
        }
        if (this.toDate) {
            const toDateDB = this.calendar.getNext(this.toDate, 'd', 1);
            filters.push({ attribute: 'lease_end_date', operator: '<', value: this.formatForDB(toDateDB) });
        }

        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'folio': {
                            filters.push({ attribute: key, operator: 'like', value: value.toString().trim() });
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

    public formatForDB(date: NgbDateStruct | null) {
        return date ? date.year + this.DELIMITER_DB + (date.month < 10 ? '0' : '') + date.month + this.DELIMITER_DB + (date.day < 10 ? '0' : '') + date.day : '';
    }

    resultNumber(val: any) {
        if (val == undefined) {
            return 0.00;
        } else {
            return Number.parseFloat(val.toString()).toFixed(2);
        }
    }

    onExportExcel() {
        if (this.rows.length > 0) {
            const filters = this.getFilter();
            this._store.dispatch(contractsActions.getContractsExportExcel({ filters: filters }));
        } else {
            Swal.fire(this._messageService.BuildError('No se puede exportar el excel, debido a que no existen ordenes.'));
        }
    }

    getContractPdf(row) {
        this.loadingPdf = true;
        this.rowId = row.id; // Asegúrate de que `row` tenga un identificador único (ej: `id`).
        this.loadingPdfMap.set(this.rowId, true); // Activa el loading solo para esta fila.

        this.contract = new ContractModel();
        this.contract.folio = row.folio;

        var params = {
            contractId: row.id,
            name: "Anexo"
        }

        this._store.dispatch(contractsActions.getContractPdf({ params }));
    }
}
