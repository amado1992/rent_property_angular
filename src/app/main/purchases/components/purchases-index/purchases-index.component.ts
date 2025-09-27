import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {DatatableComponent, ColumnMode, SortType} from '@swimlane/ngx-datatable';
import {FormControl, FormGroup} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {Subscription} from 'rxjs';
import {debounce} from 'lodash';
import Swal from 'sweetalert2';

import {PurchaseModel} from '../../models/purchase.model';
import {PageModel} from '../../../common/models/page.model';
import {SimpleModel} from '../../../common/models/simple.model';
import {AppState} from '../../../common/redux/general.reducers';
import {Filter, FilterModel} from '../../../common/models/filter.model';
import {MessageService} from '../../../common/services/message.service';
import {PermissionService} from '../../../common/services/permission.service';
import * as purchasesActions from '../../../purchases/redux/purchases.actions';
import {PurchasesPaidComponent} from '../purchases-paid/purchases-paid.component';

@Component({
    selector: 'app-purchases-index',
    templateUrl: './purchases-index.component.html',
    styleUrls: ['./purchases-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PurchasesIndexComponent implements OnInit, OnDestroy {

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

    _payment_ways: SimpleModel[];
    _currencies: SimpleModel[];

    _permissions = {
        'read': 'purchase.purchases.read',
        'create': 'purchase.purchases.create',
        'update': 'purchase.purchases.update',
        'destroy': 'purchase.purchases.destroy'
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
                private _permissionService: PermissionService,
                private _modalService: NgbModal) {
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
        this._filterForm.get('payment_way').setValue('');
        this._filterSearch.reset();
        this.filterAll();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onExportExcel() {
        const filters = this.getFilter();
        this._store.dispatch(purchasesActions.getPurchasesExportExcel({filters: filters}));
    }

    onUpdatePurchase(event, purchase: PurchaseModel) {
        this._store.dispatch(purchasesActions.savePurchase({params: purchase}));
        this._router.navigate(['/purchases/update']).then();
    }

    onDestroy(purchase: PurchaseModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de eliminar esta compra?', 'Eliminar Compra')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: purchase.id
                    };
                    this._store.dispatch(purchasesActions.destroyPurchase({params: params}));
                }
            }
        );
    }

    onSendToReception(purchase: PurchaseModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de enviar a recepción?', 'Enviar a Recepción')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: purchase.id
                    };
                    this._store.dispatch(purchasesActions.sendPurchaseToReception({params: params}));
                }
            }
        );
    }

    onMarkAsPaid(purchase: PurchaseModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de cambiar a pagada esta compra?', 'Compra')).then(
            (result) => {
                if (result.value) {
                    const modalRef = this._modalService.open(PurchasesPaidComponent, {
                        centered: true,
                        size: 'md',
                        backdrop: 'static'
                    });
                    modalRef.componentInstance.purchase = purchase;
                    modalRef.result.then();
                }
            }
        );
    }

    onMarkAsCancelled(purchase: PurchaseModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de cancelar?', 'Compra')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: purchase.id
                    };
                    this._store.dispatch(purchasesActions.markPurchaseAsCancelled({params: params}));
                }
            }
        );
    }

    onGetFile(purchase: PurchaseModel) {
        const params = {
            id: purchase.id
        };
        this._store.dispatch(purchasesActions.getPurchaseFile({params: params}));
    }

    listeningActions(): void {
        this._subscription.add(
            this._store.subscribe(state => {
                    this.rows = state.purchases.purchases.value;
                    this._pageModel.count = state.purchases.purchases.total;
                    this._payment_ways = state.auth.payment_ways;
                    this._currencies = state.auth.currencies;
                }
            )
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.destroyPurchaseComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.sendPurchaseToReceptionComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.markPurchaseAsPaidComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.markPurchaseAsCancelledComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.getPurchaseFileComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.getPurchasesExportExcelComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );
    }

    initializeFilter(): void {
        this._filterForm = new FormGroup({
            'number': new FormControl(),
            'payment_way': new FormControl(''),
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

        this._store.dispatch(purchasesActions.filterAllPurchases({filter: this._filterModel}));
    }

    getFilter(): Filter[] {
        const filters = [];
        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'number':
                        case 'payment_way': {
                            filters.push({attribute: key, operator: 'like', value: value});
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
