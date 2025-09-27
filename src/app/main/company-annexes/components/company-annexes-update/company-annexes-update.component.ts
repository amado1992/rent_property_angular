import { AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { AppState } from '../../../common/redux/general.reducers';
import { AnnexModel } from '../../models/company-annex.model';
import * as annexesActions from '../../redux/company-annexes.actions';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import { debounce } from 'lodash';
import * as providersActions from '../../../providers/redux/providers.actions';
import { ProviderModel } from 'app/main/providers/models/provider.model';

@Component({
    selector: 'app-company-annexes-update',
    templateUrl: './company-annexes-update.component.html',
    styleUrls: ['./company-annexes-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class CompanyAnnexesUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() annex: AnnexModel;
    _updateAnnexForm: FormGroup;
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
        private _messageService: MessageService,
        private _dateFormatPipe: DateFormatPipe) {
        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
        this.getProvidersBySearch = debounce(this.getProvidersBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllContractsBySearch("");
        this.getProvidersBySearch("");
        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.annex.contract) {
                this.contracts = [this.annex.contract];
                this._updateAnnexForm.get('contracts_id').setValue(this.annex.contracts_id);
            }

            if (this.annex.company) {
                this.contracts = [this.annex.company];
                this._updateAnnexForm.get('furniture_companies_id').setValue(this.annex.furniture_companies_id);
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
        if (this._updateAnnexForm.invalid) {
            return;
        }

        if (parseFloat(this._updateAnnexForm.get('client_rental_price').value) > parseFloat(this._updateAnnexForm.get('company_rental_price').value)) {
            Swal.fire(this._messageService.BuildError('La renta del cliente debe ser menor o igual a la que proporciona la empresa.'));
            return;
        }

        if (parseFloat(this._updateAnnexForm.get('client_furniture_rental_price').value) > parseFloat(this._updateAnnexForm.get('company_furniture_rental_price').value)) {
            Swal.fire(this._messageService.BuildError('La renta de muebles del cliente debe ser menor o igual a la que proporciona la empresa.'));
            return;
        }

        let id = this.annex.id;
        this.annex = new AnnexModel();

        this.annex.id = id;
        this.annex.client_rental_price = this._updateAnnexForm.get('client_rental_price').value;
        this.annex.company_rental_price = this._updateAnnexForm.get('company_rental_price').value;
        this.annex.client_furniture_rental_price = this._updateAnnexForm.get('client_furniture_rental_price').value;
        this.annex.company_furniture_rental_price = this._updateAnnexForm.get('company_furniture_rental_price').value;
        this.annex.furniture_companies_id = this._updateAnnexForm.get('furniture_companies_id').value;
        this.annex.status_company_id = this._updateAnnexForm.get('status_company_id').value;
        this.annex.payment_comments = this._updateAnnexForm.get('payment_comments').value;
        this.annex.signed_seal = this._updateAnnexForm.get('signed_seal').value;
        this.annex.contracts_id = this._updateAnnexForm.get('contracts_id').value;

        this.annex.client_internet_rental_price = this._updateAnnexForm.get('client_internet_rental_price').value;
        this.annex.internet_companies_id = this._updateAnnexForm.get('internet_companies_id').value;
        this.annex.person_contracting_internet = this._updateAnnexForm.get('person_contracting_internet').value;
        this.annex.internet_service_account = this._updateAnnexForm.get('internet_service_account').value;
        this.annex.internet_service_comments = this._updateAnnexForm.get('internet_service_comments').value;

        this.annex.utility = parseFloat(Number(this.annex.company_rental_price).toFixed(2)) + parseFloat(Number(this.annex.company_furniture_rental_price).toFixed(2)) - parseFloat(Number(this.annex.client_rental_price).toFixed(2)) - parseFloat(Number(this.annex.client_furniture_rental_price).toFixed(2)) - parseFloat(Number(this.annex.client_internet_rental_price).toFixed(2));
        this.annex.utility = parseFloat(Number(this.annex.utility).toFixed(2));

        this.loadingSaving = true;
        this._store.dispatch(annexesActions.updateAnnex({ params: this.annex }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._updateAnnexForm.controls;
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
                .pipe(ofType(annexesActions.updateAnnexComplete))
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
        const date = this._dateFormatPipe.transform(this.annex.date_created, 'yyyy-MM-dd');

        this._updateAnnexForm = new FormGroup({
            'id': new FormControl(this.annex.id, Validators.required),
            'client_rental_price': new FormControl(this.annex.client_rental_price, Validators.required),
            'company_rental_price': new FormControl(this.annex.company_rental_price, Validators.required),
            'client_furniture_rental_price': new FormControl(this.annex.client_furniture_rental_price),
            'company_furniture_rental_price': new FormControl(this.annex.company_furniture_rental_price),
            'furniture_companies_id': new FormControl(this.annex.furniture_companies_id),
            'contracts_id': new FormControl(this.annex.contracts_id, Validators.required),
            'status_company_id': new FormControl(this.annex.status_company_id, Validators.required),
            'payment_comments': new FormControl(this.annex.payment_comments),
            'signed_seal': new FormControl(this.annex.signed_seal, Validators.required),

            // internet
            'client_internet_rental_price': new FormControl(this.annex.client_internet_rental_price),
            'internet_companies_id': new FormControl(this.annex.internet_companies_id),
            'person_contracting_internet': new FormControl(this.annex.person_contracting_internet),
            'internet_service_account': new FormControl(this.annex.internet_service_account),
            'internet_service_comments': new FormControl(this.annex.internet_service_comments)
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
