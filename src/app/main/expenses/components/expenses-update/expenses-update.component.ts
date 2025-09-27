import { AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { AppState } from '../../../common/redux/general.reducers';
import { ExpenseModel } from '../../models/expense.model';
import * as expensesActions from '../../redux/expenses.actions';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import { debounce } from 'lodash';
import { ProductModel } from 'app/main/products/models/product.model';
import { ProviderModel } from 'app/main/providers/models/provider.model';
import * as providersActions from '../../../providers/redux/providers.actions';
import * as productsActions from '../../../products/redux/products.actions';

@Component({
    selector: 'app-expenses-update',
    templateUrl: './expenses-update.component.html',
    styleUrls: ['./expenses-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ExpensesUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() expense: ExpenseModel;
    @Input() contractId: number = 0;
    _expense: ExpenseModel;
    _updateExpenseForm: FormGroup;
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

    providers: ProviderModel[];
    loadingProvider: boolean;
    operationType: any[];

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
        private _messageService: MessageService,
        private _dateFormatPipe: DateFormatPipe) {
        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.getProvidersBySearch = debounce(this.getProvidersBySearch, 500);
        this.getBranchOffices();

        this._expense = new ExpenseModel();
    }

    ngOnInit(): void {
        this._expense = this.expense;

        this.getAllContractsBySearch("");
        this.getProvidersBySearch("");
        this.getAllProductsBySearchInit();
        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.expense.branchOffices) {
                this._branchsOffices = [this.expense.branchOffices];
                this._updateExpenseForm.get('branch_offices_id').setValue(this.expense.branch_offices_id);
            }

            if (this.expense.contract) {
                this.contracts = [this.expense.contract];
                this._updateExpenseForm.get('contracts_id').setValue(this.expense.contracts_id);
                this.onChangeContract(this.expense.contracts_id);

                var contractName = this.getSelectedContractText();
                this._updateExpenseForm.get('contract_name').setValue(contractName);
            }

            if (this.expense.product) {
                this._products = [this.expense.product];
                this._updateExpenseForm.get('products_id').setValue(this.expense.products_id);
            }

            if (this.expense.provider) {
                this.providers = [this.expense.provider];
                this._updateExpenseForm.get('providers_id').setValue(this.expense.providers_id);
            }

            if (this.expense.operationType) {
                this.operationType = [this.expense.operationType];
                this._updateExpenseForm.get('operation_type_id').setValue(parseInt(this.expense.operation_type_id.toString()));
            }

        }, 1000);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate(): void {
        this._submitted = true;
        if (this._updateExpenseForm.invalid) {
            return;
        }
        let id = this.expense.id;
        this.expense = new ExpenseModel();

        this.expense.id = id;
        this.expense.amount_money = this._updateExpenseForm.get('amount_money').value;

        this.expense.contracts_id = this._updateExpenseForm.get('contracts_id').value;
        this.expense.branch_offices_id = this._updateExpenseForm.get('branch_offices_id').value;
        this.expense.products_id = this._updateExpenseForm.get('products_id').value;
        this.expense.providers_id = this._updateExpenseForm.get('providers_id').value;
        this.expense.observation = this._updateExpenseForm.get('observation').value;
        this.expense.operation_type_id = this._updateExpenseForm.get('operation_type_id').value;
        this.expense.percent = this._updateExpenseForm.get('percent').value ?? 1;
        this.expense.isProjection = this._updateExpenseForm.get('isProjection').value;

        this.loadingSaving = true;

        this._store.dispatch(expensesActions.updateExpense({ params: this.expense }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._updateExpenseForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this.operationType = state.auth.operation_type;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(expensesActions.updateExpenseComplete))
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
        this._updateExpenseForm = new FormGroup({
            'amount_money': new FormControl(this.expense.amount_money, Validators.required),
            'contracts_id': new FormControl(this.expense.contracts_id),
            'branch_offices_id': new FormControl(this.expense.branch_offices_id),
            'products_id': new FormControl(this.expense.products_id, Validators.required),
            'providers_id': new FormControl(this.expense.providers_id),
            'observation': new FormControl(this.expense.observation),
            'operation_type_id': new FormControl(this.expense.operation_type_id),
            'percent': new FormControl(parseFloat(this.expense.percent.toString()), Validators.required),
            'isProjection': new FormControl(this.expense.isProjection, Validators.required),

            'contract_name': new FormControl('')
        });
    }

    onChangeCategory(event) {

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

    getAllProductsBySearch(event) {

        this._loadingProduct = true;
        var params = {}

        // Validate and convert the search term
        const searchTerm = event.term ? event.term.toString() : '';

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
        }
    }

    getSelectedContractText(): string {
        const selectedId = this._updateExpenseForm.get('contracts_id').value;
        const selectedContract = this.contracts.find(item => item.id === selectedId);

        if (!selectedContract) return 'Ningún contrato seleccionado';

        return `${selectedContract.folio}-${selectedContract.customer?.reason_social}-${selectedContract.property?.name}`;
    }
}
