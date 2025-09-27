import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import * as annexesActions from '../../redux/company-annexes.actions';
import { AppState } from '../../../common/redux/general.reducers';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import { AnnexModel } from '../../models/company-annex.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { debounce } from 'lodash';
import * as providersActions from '../../../providers/redux/providers.actions';
import { ProviderModel } from 'app/main/providers/models/provider.model';

@Component({
    selector: 'app-company-annexes-new',
    templateUrl: './company-annexes-new.component.html',
    styleUrls: ['./company-annexes-new.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class CompanyAnnexesNewComponent implements OnInit, OnDestroy {

    _addNewAnnexForm: FormGroup;
    _submitted = false;

    private _subscription = new Subscription();

    _loadingContract = false;
    contracts: ContractModel[];
    _contract: ContractModel;

    statusCompany: any[];
    companies: any[];

    signedSeal =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    providers: ProviderModel[];
    loadingProvider: boolean;
    operationType: any[];
    loadingSaving: boolean = false;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService) {

        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
        this.getProvidersBySearch = debounce(this.getProvidersBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllContractsBySearch("");
        this.getProvidersBySearch("");
        this.listeningActions();
        this.initializeForm();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate(): void {
        this._submitted = true;
        if (this._addNewAnnexForm.invalid) {
            return;
        }

        if (this._addNewAnnexForm.get('client_rental_price').value > this._addNewAnnexForm.get('company_rental_price').value) {
            Swal.fire(this._messageService.BuildError('La renta del cliente debe ser menor o igual a la que proporciona la empresa.'));
            return;
        }

        if (this._addNewAnnexForm.get('client_furniture_rental_price').value > this._addNewAnnexForm.get('company_furniture_rental_price').value) {
            Swal.fire(this._messageService.BuildError('La renta de muebles del cliente debe ser menor o igual a la que proporciona la empresa.'));
            return;
        }

        var annex = new AnnexModel();

        annex.client_rental_price = this._addNewAnnexForm.get('client_rental_price').value;
        annex.company_rental_price = this._addNewAnnexForm.get('company_rental_price').value;
        annex.client_furniture_rental_price = this._addNewAnnexForm.get('client_furniture_rental_price').value;
        annex.company_furniture_rental_price = this._addNewAnnexForm.get('company_furniture_rental_price').value;
        annex.furniture_companies_id = this._addNewAnnexForm.get('furniture_companies_id').value;
        annex.status_company_id = this._addNewAnnexForm.get('status_company_id').value;
        annex.payment_comments = this._addNewAnnexForm.get('payment_comments').value;
        annex.signed_seal = this._addNewAnnexForm.get('signed_seal').value;
        annex.contracts_id = this._addNewAnnexForm.get('contracts_id').value;

        annex.client_internet_rental_price = this._addNewAnnexForm.get('client_internet_rental_price').value;
        annex.internet_companies_id = this._addNewAnnexForm.get('internet_companies_id').value;
        annex.person_contracting_internet = this._addNewAnnexForm.get('person_contracting_internet').value;
        annex.internet_service_account = this._addNewAnnexForm.get('internet_service_account').value;
        annex.internet_service_comments = this._addNewAnnexForm.get('internet_service_comments').value;

        annex.utility = parseFloat(Number(annex.company_rental_price).toFixed(2)) + parseFloat(Number(annex.company_furniture_rental_price).toFixed(2)) - parseFloat(Number(annex.client_rental_price).toFixed(2)) - parseFloat(Number(annex.client_furniture_rental_price).toFixed(2)) - parseFloat(Number(annex.client_internet_rental_price).toFixed(2));
        annex.utility = parseFloat(Number(annex.utility).toFixed(2));

        this.loadingSaving = true;
        this._store.dispatch(annexesActions.addNewAnnex({ params: annex }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._addNewAnnexForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this.statusCompany = state.auth.status_company;
                this.companies = state.auth.companies;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(annexesActions.addNewAnnexComplete))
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
                .pipe(ofType(providersActions.getAllProvidersBySearchComplete))
                .subscribe(response => {
                    this.providers = response.data.data;
                    this.loadingProvider = false;
                })
        );
    }

    initializeForm(): void {
        this._addNewAnnexForm = new FormGroup({
            'client_rental_price': new FormControl(0.00, Validators.required),
            'company_rental_price': new FormControl(0.00, Validators.required),
            'client_furniture_rental_price': new FormControl(0.00),
            'company_furniture_rental_price': new FormControl(0.00),
            'furniture_companies_id': new FormControl(null),
            'contracts_id': new FormControl(null, Validators.required),
            'status_company_id': new FormControl(null, Validators.required),
            'payment_comments': new FormControl(''),
            'signed_seal': new FormControl('', Validators.required),

            // internet
            'client_internet_rental_price': new FormControl(0.00),
            'internet_companies_id': new FormControl(null),
            'person_contracting_internet': new FormControl(''),
            'internet_service_account': new FormControl(''),
            'internet_service_comments': new FormControl('')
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

    onChangeContract(event) {
        if (!event) {
            this._contract = null;
            this._addNewAnnexForm.get('client_rental_price').setValue('');
            this._addNewAnnexForm.get('payment_comments').setValue('');
            return;
        }

        this._contract = this.contracts.find(function (row) {
            return row.id == event;
        });

        this._addNewAnnexForm.get('client_rental_price').setValue(this._contract.total_monthly_expense);
        this._addNewAnnexForm.get('payment_comments').setValue(this._contract.payment_comments);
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
}
