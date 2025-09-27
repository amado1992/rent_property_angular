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
import * as expensesActions from '../../redux/expenses.actions';
import { MessageService } from '../../../common/services/message.service';
import { PermissionService } from '../../../common/services/permission.service';
import { ExpensesNewComponent } from '../expenses-new/expenses-new.component';
import { ExpensesUpdateComponent } from '../expenses-update/expenses-update.component';
import { ExpenseModel } from '../../models/expense.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { ProductModel } from 'app/main/products/models/product.model';
import * as productsActions from '../../../products/redux/products.actions';
import * as List from '../../../common/utils/list.const';
import { SimpleModel } from 'app/main/common/models/simple.model';

@Component({
    selector: 'app-expenses-index',
    templateUrl: './expenses-index.component.html',
    styleUrls: ['./expenses-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ExpensesIndexComponent implements OnInit, OnDestroy {

    public rows = [];
    public ColumnMode = ColumnMode;
    public SortType = SortType;

    _collapseStatus = true;

    _filterForm: FormGroup;
    _filterSearch: FormGroup;
    _pageModel: PageModel;
    _filterModel: FilterModel;
    _searchFilter: boolean;

    collection = List.COLLECTION;

    _permissions = {
        'read': 'expense.expenses.read',
        'create': 'expense.expenses.create',
        'update': 'expense.expenses.update',
        'destroy': 'expense.expenses.destroy'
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

    @Input() contractId = 0;
    operationType: any[];

    _categories: SimpleModel[];

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    public hoveredDate: NgbDate | null = null;
    public fromDate: NgbDate | null;
    public toDate: NgbDate | null;
    readonly DELIMITER_DB = '-';

    productIds: number[] = [];

    _products: ProductModel[];
    _loadingProduct: boolean;

    loading: boolean = false;
    loadingExcel: boolean = false;

    companies: any[] = [];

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
        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllContractsBySearch("");
        this.getAllProductsBySearchInit();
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
        this.getAllProductsBySearchInit();

        this.setOperationNone();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onModalNewExpenseOpen() {
        const modalRef = this._modalService.open(ExpensesNewComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        });

        modalRef.componentInstance.contractId = this.contractId;
    }

    onModalUpdateExpenseOpen(event, expense: ExpenseModel) {
        const modalRef = this._modalService.open(ExpensesUpdateComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        });

        modalRef.componentInstance.expense = expense;
        modalRef.componentInstance.contractId = this.contractId;
        modalRef.result.then();
    }

    onDestroy(Expense: ExpenseModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Está seguro de eliminar este pago?', 'Eliminar pago')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: Expense.id
                    };
                    this._store.dispatch(expensesActions.destroyExpense({ params: params }));
                }
            }
        );
    }

    listeningActions(): void {
        this._subscription.add(this._store.subscribe(state => {
            if (state.auth.auth) {
                this.operationType = state.auth.operation_type;
                this._categories = state.auth.product_categories;
                this.companies = state.auth.companies;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.addNewExpenseComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.updateExpenseComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.destroyExpenseComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.getExpensePdfComplete))
                .subscribe((pdfBlob: any) => {
                    const downloadUrl = window.URL.createObjectURL(pdfBlob.data);
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.download = 'pago.pdf';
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
                .pipe(ofType(productsActions.getAllProductsBySearchComplete))
                .subscribe(response => {
                    this._products = response.data.data;
                    this._loadingProduct = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.getExpenseExportExcelComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                    this.loadingExcel = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.filterAllExpensesComplete))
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
            'products_id': new FormControl(),
            'operation_type_id': new FormControl(),
            'view_design': new FormControl(),
            'categorys_id': new FormControl(),
            'companies_id': new FormControl()
        });

        this._filterSearch = new FormGroup({
            'search': new FormControl()
        });

        this.setOperationNone();
    }

    filterAll(): void {
        this._filterModel = {
            search: {
                paginate: this._pageModel.limit,
                orderBy: this._pageModel.orderBy,
                direction: this._pageModel.orderDir,
                contractId: this.contractId != undefined && this.contractId != null ? this.contractId : 0
            },
            filters: this.getFilter()
        };
        if (this._pageModel.offset > 0) {
            this._filterModel.search.page = this._pageModel.offset + 1;
        }

        this.loading = true;

        this._store.dispatch(expensesActions.filterAllExpenses({ filter: this._filterModel }));
    }

    getFilter(): Filter[] {
        const filters = [];

        if (this.fromDate) {
            filters.push({ attribute: 'date_created', operator: '>=', value: this.formatForDB(this.fromDate) });
        }
        if (this.toDate) {
            const toDateDB = this.calendar.getNext(this.toDate, 'd', 1);
            filters.push({ attribute: 'date_created', operator: '<', value: this.formatForDB(toDateDB) });
        }

        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'companies_id':
                        case 'categorys_id':
                        case 'view_design':
                        case 'contracts_id':
                        case 'products_id': {
                            filters.push({ attribute: key, operator: '=', value: value });
                            break;
                        }
                    }
                }
            }
        } else {
            if (this._filterSearch.value.search && this._filterSearch.value.search !== '') {
                filters.push({ attribute: 'search', operator: 'like', value: encodeURIComponent(this._filterSearch.value.search.trim()) });
            }
        }
        return filters;
    }

    getExpensePdf(id) {

        var params = {
            expenseId: id,
            name: "pago"
        }

        this._store.dispatch(expensesActions.getExpensePdf({ params }));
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

    getAllProductsBySearch(event) {

        this._loadingProduct = true;
        var params = {}

        // Validate and convert the search term
        const searchTerm = event.term ? event.term.toString().trim() : '';

        params = {
            search: encodeURIComponent(searchTerm)
        }

        // Add the array of IDs if not empty
        if (this.productIds.length > 0) {

            params = {
                search: encodeURIComponent(searchTerm),
                products: this.productIds.join(',')
            }
        }

        // Dispatch the action of NgRx
        this._store.dispatch(productsActions.getAllProductsBySearch({ params }));
    }

    getAllProductsBySearchInit() {

        this._loadingProduct = true;
        var params = {
            search: "",
            products: this.productIds.join(',')
        }

        this._store.dispatch(productsActions.getAllProductsBySearch({ params }));
    }

    onExportExcel() {
        /* var operation_type_id = this._filterForm.get('operation_type_id').value;
         if (operation_type_id == null || operation_type_id == undefined) {
             Swal.fire(this._messageService.BuildError('Seleccione la operación.', 'Operación'));
             return;
         }
 
         var operation = this.operationType.find(function (row) {
             return row.id == operation_type_id;
         });*/

        // if (operation.key != "None") {
        if (this._filterForm.get('view_design').value == null || this._filterForm.get('view_design').value == undefined) {
            Swal.fire(this._messageService.BuildError('Seleccione el excel.', 'Excel'));
            return;
        }
        // }

        if (this.rows.length > 0) {
            this._filterModel = {
                search: {
                    paginate: this._pageModel.limit,
                    orderBy: this._pageModel.orderBy,
                    direction: this._pageModel.orderDir,
                    operation_type_id: "None" /*operation != undefined ? operation.key : "None"*/
                },
                filters: this.getFilter()
            };

            if (this._pageModel.offset > 0) {
                this._filterModel.search.page = this._pageModel.offset + 1;
            }

            this.loadingExcel = true;
            this._store.dispatch(expensesActions.getExpenseExportExcel({ filters: this._filterModel }));
        } else {
            Swal.fire(this._messageService.BuildError('No se puede exportar el excel, debido a que no existen elementos.'));
        }
    }

    setOperationNone(): void {
        var operation = this.operationType?.find(function (row) {
            return row.key == 'None';
        });

        if (operation != undefined) {
            this._filterForm.get('operation_type_id').setValue(operation.id);
        }
    }

    getOperationNone(): boolean {
        var operation_type_id = this._filterForm.get('operation_type_id').value
        var operation = this.operationType.find(function (row) {
            return row.id == operation_type_id;
        });

        if (operation != undefined) {
            if (operation.key == 'None') {
                return true
            }
        }

        return false;
    }
}
