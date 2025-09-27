import {AfterViewInit, Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import Swal from 'sweetalert2';

import {UserModel} from '../../../users/models/user.model';
import {AppState} from '../../../common/redux/general.reducers';
import {SimpleModel} from '../../../common/models/simple.model';
import * as purchasesActions from '../../redux/purchases.actions';
import * as usersAction from '../../../users/redux/users.actions';
import {ProviderModel} from '../../../providers/models/provider.model';
import {MessageService} from '../../../common/services/message.service';
import * as providersActions from '../../../providers/redux/providers.actions';
import {PaymentFormatModel} from '../../../common/models/payment-format.model';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';
import {BranchOfficeModel} from '../../../branch-offices/models/branch-office.model';

@Component({
    selector: 'app-purchases-new',
    templateUrl: './purchases-new.component.html',
    styleUrls: ['./purchases-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class PurchasesNewComponent implements OnInit, AfterViewInit, OnDestroy {

    _addNewPurchaseForm: FormGroup;
    _submitted = false;

    _auth: UserModel;
    _loadingUser: boolean;
    _users: UserModel[];
    _providers: ProviderModel[];
    _loadingProvider = false;
    _area = 0;

    _ticket_types: SimpleModel[];
    _currencies: SimpleModel[];
    _payment_ways: SimpleModel[];
    _payment_formats: PaymentFormatModel[];
    _branch_offices: BranchOfficeModel[];

    _payment_format_show = true;

    _products: any[] = [];
    _totals: any[] = [];

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _messageService: MessageService,
                private _dateFormatPipe: DateFormatPipe,
                private _router: Router) {
        this.getAllProviders();
        this.getAllUsers();
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
        this.setValidators();
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            if (this._branch_offices.length === 1) {
                this.controls.branch_office.setValue(this._branch_offices[0].id);
            }
        }, 0);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate() {
        this._submitted = true;
        if (this._addNewPurchaseForm.invalid) {
            return;
        }

        if (this._products.length === 0) {
            Swal.fire(this._messageService.BuildError('Debe existir al menos un producto.'));
            return;
        }

        let existProductNotSelect = false;
        this._products.forEach(product => {
            if (!product.product_id) {
                existProductNotSelect = true;
                return;
            }
        });

        if (existProductNotSelect) {
            Swal.fire(this._messageService.BuildError('Producto sin seleccionar'));
            return;
        }

        const purchase = {
            'date': this._addNewPurchaseForm.get('date').value,
            'ticket_type': this._addNewPurchaseForm.get('ticket_type').value,
            'currency': this._addNewPurchaseForm.get('currency').value,
            'payment_way': this._addNewPurchaseForm.get('payment_way').value,
            'payment_date': this._addNewPurchaseForm.get('payment_date').value,
            'observations': this._addNewPurchaseForm.get('observations').value,
            'branch_office_id': this._addNewPurchaseForm.get('branch_office').value,
            'payment_format_id': this._addNewPurchaseForm.get('payment_format').value,
            'user_employee_id': this._addNewPurchaseForm.get('user_employee').value,
            'user_authorize_id': this._auth.id,
            'provider_id': this._addNewPurchaseForm.get('provider').value,
            'discount_applied': this._totals[0]['_discountApplied'],
            'subtotal': this._totals[0]['_subTotal'],
            'vat_applied': this._totals[0]['_vatApplied'],
            'total': this._totals[0]['_total'],
            'products': this._products
        };

        this._store.dispatch(purchasesActions.addNewPurchase({params: purchase}));
    }

    onClose() {
        this._router.navigate(['/purchases/index']).then();
    }

    get controls() {
        return this._addNewPurchaseForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._auth = state.auth.auth.user;
                    this._ticket_types = state.auth.ticket_types;
                    this._currencies = state.auth.currencies;
                    this._payment_ways = state.auth.payment_ways;
                    this._payment_formats = state.auth.payment_formats;
                    this._branch_offices = state.auth.branch_offices;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(providersActions.getAllProvidersComplete))
                .subscribe(response => {
                    this._providers = response.data.data;
                    this._loadingProvider = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(usersAction.getAllUsersComplete))
                .subscribe(response => {
                    this._users = response.data.data;
                    this._loadingUser = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.addNewPurchaseComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                    setTimeout(() => {
                        this._router.navigate(['/purchases/index']).then();
                    }, 300);
                })
        );
    }

    initializeForm(): void {
        const to_date = this._dateFormatPipe.transform(new Date(), 'yyyy-MM-dd');

        this._addNewPurchaseForm = new FormGroup({
            'date': new FormControl(to_date, Validators.required),
            'ticket_type': new FormControl('COMPRA', Validators.required),
            'currency': new FormControl('PESOS_MXN', Validators.required),
            'payment_way': new FormControl('CONTADO', Validators.required),
            'payment_format': new FormControl('', Validators.required),
            'branch_office': new FormControl('', Validators.required),
            'payment_date': new FormControl(''),
            'provider': new FormControl('', Validators.required),
            'rfc': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'user_employee': new FormControl('', Validators.required),
            'user_authorize': new FormControl({
                value: this._auth.name + ' ' + this._auth.last_name,
                disabled: true
            }, Validators.required),
            'observations': new FormControl('')
        });

        this._totals.push({
            _discountApplied: '0.00',
            _subTotal: '0.00',
            _vatApplied: '0.00',
            _total: '0.00'
        });
    }

    setValidators() {
        const payment_format = this._addNewPurchaseForm.get('payment_format');
        const payment_date = this._addNewPurchaseForm.get('payment_date');

        this._addNewPurchaseForm.get('payment_way').valueChanges
            .subscribe(payment_way => {
                if (payment_way === 'CONTADO') {
                    payment_format.setValidators([Validators.required]);
                    payment_date.setValidators(null);
                    this._payment_format_show = true;
                } else {
                    payment_format.setValidators(null);
                    payment_date.setValidators([Validators.required]);
                    this._payment_format_show = false;
                }

                payment_format.updateValueAndValidity();
                payment_date.updateValueAndValidity();
            });

        this._addNewPurchaseForm.get('provider').valueChanges
            .subscribe(provider_id => {
                if (!provider_id) {
                    this._addNewPurchaseForm.get('rfc').setValue('');
                    this._addNewPurchaseForm.get('email').setValue('');
                    this._area = 0;
                    this._addNewPurchaseForm.get('cellphone').setValue('');
                    return;
                }

                const provider = this._providers.find(function (providerModel) {
                    return providerModel.id === provider_id;
                });

                this._addNewPurchaseForm.get('rfc').setValue(provider.rfc);
                this._addNewPurchaseForm.get('email').setValue(provider.email);
                this._area = provider.country.phone_code;
                this._addNewPurchaseForm.get('cellphone').setValue(provider.cellphone);
            });
    }

    getAllProviders() {
        this._loadingProvider = true;
        this._store.dispatch(providersActions.getAllProviders());
    }

    getAllUsers() {
        this._loadingUser = true;
        this._store.dispatch(usersAction.getAllUsers());
    }
}
