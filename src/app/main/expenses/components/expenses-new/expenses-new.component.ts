import { AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import * as expensesActions from '../../redux/expenses.actions';
import { AppState } from '../../../common/redux/general.reducers';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import { ExpenseModel } from '../../models/expense.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import * as providersActions from '../../../providers/redux/providers.actions';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { debounce } from 'lodash';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import { ProductModel } from 'app/main/products/models/product.model';
import * as productsActions from '../../../products/redux/products.actions';
import { ProviderModel } from 'app/main/providers/models/provider.model';

@Component({
    selector: 'app-expenses-new',
    templateUrl: './expenses-new.component.html',
    styleUrls: ['./expenses-new.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ExpensesNewComponent implements OnInit, AfterViewInit, OnDestroy {

    _addNewExpenseForm: FormGroup;
    _submitted = false;

    private _subscription = new Subscription();

    _loadingContract = false;
    contracts: ContractModel[];
    _contract: ContractModel;

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    branchOfficesId: number = 0;
    productIds: number[] = [];

    _products: ProductModel[];
    _loadingProduct: boolean;
    product: ProductModel;

    providers: ProviderModel[];
    loadingProvider: boolean;
    operationType: any[];

    @Input() contractId: number = 0;

    percentages =
        [
            { id: 0, name: '0%' },
            { id: 1, name: '1%' },
            { id: 2, name: '2%' },
            { id: 3, name: '3%' },
            { id: 4, name: '4%' },
            { id: 5, name: '5%' },
            { id: 6, name: '6%' },
            { id: 7, name: '7%' },
            { id: 8, name: '8%' },
            { id: 9, name: '9%' },
            { id: 10, name: '10%' }
        ];

    yesOrNot =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    loadingSaving: boolean = false;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService) {

        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.getProvidersBySearch = debounce(this.getProvidersBySearch, 500);
        this.getBranchOffices();
    }

    ngOnInit(): void {
        this.initializeForm();
        this.getAllContractsBySearch("");
        this.getProvidersBySearch("");
        this.getAllProductsBySearchInit();
        this.listeningActions();
    }

    ngAfterViewInit(): void {
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate(): void {
        this._submitted = true;
        if (this._addNewExpenseForm.invalid) {
            return;
        }

        var expense = new ExpenseModel();
        expense.amount_money = this._addNewExpenseForm.get('amount_money').value;

        expense.contracts_id = this._addNewExpenseForm.get('contracts_id').value;
        expense.branch_offices_id = this._addNewExpenseForm.get('branch_offices_id').value;
        expense.products_id = this._addNewExpenseForm.get('products_id').value;
        expense.providers_id = this._addNewExpenseForm.get('providers_id').value;
        expense.observation = this._addNewExpenseForm.get('observation').value;
        expense.operation_type_id = this._addNewExpenseForm.get('operation_type_id').value;
        expense.percent = this._addNewExpenseForm.get('percent').value ?? 1;
        expense.isProjection = this._addNewExpenseForm.get('isProjection').value;

        this.loadingSaving = true;

        this._store.dispatch(expensesActions.addNewExpense({ params: expense }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._addNewExpenseForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this.operationType = state.auth.operation_type;

                var operationType = this.operationType.find(function (row) {
                    return row.key == 'Expense';
                });

                if (operationType != undefined) {
                    this._addNewExpenseForm.get('operation_type_id').setValue(operationType.id);
                }
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.addNewExpenseComplete))
                .subscribe(response => {
                    this.onClose();
                    this.loadingSaving = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.getAllContractsBySearchComplete))
                .subscribe(response => {
                    this.contracts = response.data.data;
                    this._loadingContract = false;

                    if (this.contractId != undefined && this.contractId != null) {
                        this.onChangeContract(this.contractId)

                        var contractName = this.getSelectedContractText();
                        this._addNewExpenseForm.get('contract_name').setValue(contractName);
                    }
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(branchofficesActions.getAllBranchOfficesComplete))
                .subscribe(response => {
                    this._branchsOffices = response.data.data;
                    this._loadingBranchOffices = false;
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
                .pipe(ofType(providersActions.getAllProvidersBySearchComplete))
                .subscribe(response => {
                    this.providers = response.data.data;
                    this.loadingProvider = false;
                })
        );
    }

    initializeForm(): void {
        this._addNewExpenseForm = new FormGroup({
            'amount_money': new FormControl(0.01, Validators.required),
            'contracts_id': new FormControl(null),
            'branch_offices_id': new FormControl(null),
            'products_id': new FormControl(null, Validators.required),
            'providers_id': new FormControl(null),
            'observation': new FormControl(''),
            'operation_type_id': new FormControl(null),
            'percent': new FormControl(5, Validators.required),
            'isProjection': new FormControl(false, Validators.required),

            'contract_name': new FormControl('')
        });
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

    getProvidersBySearch(event) {
        this.loadingProvider = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(providersActions.getAllProvidersBySearch({ params: params }));
    }

    onChangeAmountMoney(event: any) {
        const val = event.target.value;
    }

    onChangeBranchOffices(event) {
        if (!event) {
            this._branchOffices = null;
            return;
        }
        this._branchOffices = this._branchsOffices.find(function (branchOffices) {
            return branchOffices.id === event;
        });
    }

    getBranchOffices() {
        this._loadingBranchOffices = true;
        this._store.dispatch(branchofficesActions.getAllBranchOffices());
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

    onChangeContract(event) {
        if (!event) {
            this._contract = null;
            return;
        }

        this._contract = this.contracts.find(function (row) {
            return row.id === event;
        });

        if (this._contract != undefined) {
            this._addNewExpenseForm.get('contracts_id').setValue(this._contract.id);
        }
    }

    getSelectedContractText(): string {
        const selectedId = this._addNewExpenseForm.get('contracts_id').value;
        const selectedContract = this.contracts.find(item => item.id === selectedId);

        if (!selectedContract) return 'Ningún contrato seleccionado';

        return `${selectedContract.folio}-${selectedContract.customer?.reason_social}-${selectedContract.property?.name}`;
    }

    onChangeService(event) {
        if (!event) {
            this.product = null;
            this._addNewExpenseForm.get('amount_money').setValue(0.00);
            return;
        }

        this.product = this._products.find(function (row) {
            return row.id === event;
        });

        if (this.product != undefined) {
            this._addNewExpenseForm.get('amount_money').setValue(this.product?.sale_price ?? 0.00);
        }
    }
}
