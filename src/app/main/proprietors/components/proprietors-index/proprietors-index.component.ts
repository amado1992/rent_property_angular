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

import { ProprietaryModel } from '../../models/proprietary.model';
import { PageModel } from '../../../common/models/page.model';
import * as proprietorsActions from '../../redux/proprietors.actions';
import { Filter, FilterModel } from '../../../common/models/filter.model';
import { AppState } from '../../../common/redux/general.reducers';
import { MessageService } from '../../../common/services/message.service';
import { PermissionService } from '../../../common/services/permission.service';

@Component({
    selector: 'app-proprietors-index',
    templateUrl: './proprietors-index.component.html',
    styleUrls: ['./proprietors-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ProprietorsIndexComponent implements OnInit, OnDestroy {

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
        'read': 'proprietary.proprietors.read',
        'create': 'proprietary.proprietors.create',
        'update': 'proprietary.proprietors.update',
        'destroy': 'proprietary.proprietors.destroy'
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

    onUpdateProprietary(event: any, proprietary: ProprietaryModel) {
        this._store.dispatch(proprietorsActions.saveProprietary({ params: proprietary }));
        this._router.navigate(['/proprietors/update']).then();
    }

    onDestroy(proprietary: ProprietaryModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Está seguro de eliminar este propietario?', 'Eliminar propietario')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: proprietary.id
                    };
                    this._store.dispatch(proprietorsActions.destroyProprietary({ params: params }));
                }
            }
        );
    }

    listeningActions(): void {
        this._subscription.add(
            this._store.subscribe(state => {
                this.rows = state.proprietorsStore.proprietors.value;
                this._pageModel.count = state.proprietorsStore.proprietors.total;
            }
            )
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(proprietorsActions.destroyProprietaryComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(proprietorsActions.getProprietorsExportExcelComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );
    }

    initializeFilter(): void {
        this._filterForm = new FormGroup({
            'reason_social': new FormControl(),
            'rfc': new FormControl(),
            'email': new FormControl(),
            'cellphone': new FormControl()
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

        this._store.dispatch(proprietorsActions.filterAllProprietors({ filter: this._filterModel }));
    }

    getFilter(): Filter[] {
        const filters = [];
        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'reason_social':
                        case 'rfc':
                        case 'email':
                        case 'cellphone': {
                            filters.push({attribute: key, operator: 'like', value: value});
                            break;
                        }
                    }
                }
            }
        } else {
            if (this._filterSearch.value.search && this._filterSearch.value.search !== '') {
                filters.push({attribute: 'search', operator: 'like', value: encodeURIComponent(this._filterSearch.value.search.trim())});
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
            this._store.dispatch(proprietorsActions.getProprietorsExportExcel({ filters: filters }));
        } else {
            Swal.fire(this._messageService.BuildError('No se puede exportar el excel, debido a que no existen propietarios.'));
        }
    }
}
