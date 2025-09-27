import {AfterViewInit, Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import Swal from 'sweetalert2';

import {PurchaseModel} from '../../models/purchase.model';
import {UserModel} from '../../../users/models/user.model';
import {SimpleModel} from '../../../common/models/simple.model';
import {AppState} from '../../../common/redux/general.reducers';
import * as usersAction from '../../../users/redux/users.actions';
import {ProviderModel} from '../../../providers/models/provider.model';
import {MessageService} from '../../../common/services/message.service';
import * as providersActions from '../../../providers/redux/providers.actions';
import * as purchasesActions from '../../../purchases/redux/purchases.actions';
import {PaymentFormatModel} from '../../../common/models/payment-format.model';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import {BranchOfficeModel} from '../../../branch-offices/models/branch-office.model';

@Component({
    selector: 'app-purchases-update',
    templateUrl: './purchases-update.component.html',
    styleUrls: ['./purchases-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PurchasesUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    purchase: PurchaseModel;

    _updatePurchaseForm: FormGroup;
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
            this.controls.payment_way.setValue(this.purchase.payment_way);
        }, 0);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate() {
        this._submitted = true;
        if (this._updatePurchaseForm.invalid) {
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

        const purchaseUpdate = {
            'id': this._updatePurchaseForm.get('id').value,
            'date': this._updatePurchaseForm.get('date').value,
            'ticket_type': this._updatePurchaseForm.get('ticket_type').value,
            'currency': this._updatePurchaseForm.get('currency').value,
            'payment_way': this._updatePurchaseForm.get('payment_way').value,
            'payment_date': this._updatePurchaseForm.get('payment_date').value,
            'observations': this._updatePurchaseForm.get('observations').value,
            'branch_office_id': this._updatePurchaseForm.get('branch_office').value,
            'payment_format_id': this._updatePurchaseForm.get('payment_format').value,
            'user_employee_id': this._updatePurchaseForm.get('user_employee').value,
            'user_authorize_id': this.purchase ? this.purchase.user_authorize.id : this._auth.id,
            'provider_id': this._updatePurchaseForm.get('provider').value,
            'discount_applied': this._totals[0]['_discountApplied'],
            'subtotal': this._totals[0]['_subTotal'],
            'vat_applied': this._totals[0]['_vatApplied'],
            'total': this._totals[0]['_total'],
            'products': this._products
        };

        this._store.dispatch(purchasesActions.updatePurchase({params: purchaseUpdate}));
    }

    onClose() {
        this._router.navigate(['/purchases/index']).then();
    }

    get controls() {
        return this._updatePurchaseForm.controls;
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
                    this.purchase = state.purchases.purchase;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(providersActions.getAllProvidersComplete))
                .subscribe(response => {
                    this._providers = response.data.data;
                    this._loadingProvider = false;
                    const provider_id = this.purchase.provider ? this.purchase.provider.id : '';
                    this._updatePurchaseForm.get('provider').setValue(provider_id);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(usersAction.getAllUsersComplete))
                .subscribe(response => {
                    this._users = response.data.data;
                    this._loadingUser = false;
                    this._updatePurchaseForm.get('user_employee').setValue(this.purchase.user_employee.id);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.updatePurchaseComplete))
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
        const partsOfDate = this.purchase.date.split('/');
        const date = new Date(
            parseInt(partsOfDate[2], 0),
            parseInt(partsOfDate[1], 0) - 1,
            parseInt(partsOfDate[0], 0)
        );
        const purchaseDate = this._dateFormatPipe.transform(date, 'yyyy-MM-dd');

        let purchasePaymentDate = null;
        if (this.purchase.payment_date) {
            const partsOfPaymentDate = this.purchase.payment_date.split('/');
            const paymentDate = new Date(
                parseInt(partsOfPaymentDate[2], 0),
                parseInt(partsOfPaymentDate[1], 0) - 1,
                parseInt(partsOfPaymentDate[0], 0)
            );
            purchasePaymentDate = this._dateFormatPipe.transform(paymentDate, 'yyyy-MM-dd');
        }

        const payment_format = this.purchase.payment_format ? this.purchase.payment_format.id : null;

        this._updatePurchaseForm = new FormGroup({
            'id': new FormControl(this.purchase.id, Validators.required),
            'date': new FormControl(purchaseDate, Validators.required),
            'ticket_type': new FormControl(this.purchase.ticket_type, Validators.required),
            'currency': new FormControl(this.purchase.currency, Validators.required),
            'payment_way': new FormControl('', Validators.required),
            'payment_format': new FormControl(payment_format, Validators.required),
            'branch_office': new FormControl(this.purchase.branch_office.id, Validators.required),
            'payment_date': new FormControl(purchasePaymentDate),
            'provider': new FormControl('', Validators.required),
            'rfc': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'user_employee': new FormControl('', Validators.required),
            'user_authorize': new FormControl({
                value: this._auth.name + ' ' + this._auth.last_name,
                disabled: true
            }, Validators.required),
            'observations': new FormControl(this.purchase.observations)
        });

        this.purchase.products.forEach(purchaseProduct => {
            const row = {
                id: purchaseProduct.id,
                description: purchaseProduct.description,
                unit_measurement: purchaseProduct.product.unit_measurement.description,
                amount_important: (purchaseProduct.product.unit_measurement.key_sat == 'KGM') ? 'amount_kilograms' : 'amount_piece',
                amount_piece: purchaseProduct.amount_piece,
                amount_kilograms: purchaseProduct.amount_kilograms,
                price: purchaseProduct.price,
                discount: purchaseProduct.discount,
                discount_applied: purchaseProduct.discount_applied,
                vat: purchaseProduct.vat,
                subtotal: purchaseProduct.subtotal,
                vat_applied: purchaseProduct.vat_applied,
                total: purchaseProduct.total,
                observations: purchaseProduct.observations,
                product_id: purchaseProduct.product.id,
                provider_id: purchaseProduct.provider.id,
                product: purchaseProduct.product
            };

            this._products.push(row);
            this._products = [...this._products];
        });

        this._totals.push({
            _discountApplied: this.purchase.discount_applied,
            _subTotal: this.purchase.subtotal,
            _vatApplied: this.purchase.vat_applied,
            _total: this.purchase.total
        });
    }

    setValidators() {
        const payment_format = this._updatePurchaseForm.get('payment_format');
        const payment_date = this._updatePurchaseForm.get('payment_date');

        this._updatePurchaseForm.get('payment_way').valueChanges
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

        this._updatePurchaseForm.get('provider').valueChanges
            .subscribe(provider_id => {
                if (!provider_id) {
                    this._updatePurchaseForm.get('rfc').setValue('');
                    this._updatePurchaseForm.get('email').setValue('');
                    this._area = 0;
                    this._updatePurchaseForm.get('cellphone').setValue('');
                    return;
                }

                const provider = this._providers.find(function (providerModel) {
                    return providerModel.id === provider_id;
                });

                this._updatePurchaseForm.get('rfc').setValue(provider.rfc);
                this._updatePurchaseForm.get('email').setValue(provider.email);
                this._area = provider.country.phone_code;
                this._updatePurchaseForm.get('cellphone').setValue(provider.cellphone);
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
