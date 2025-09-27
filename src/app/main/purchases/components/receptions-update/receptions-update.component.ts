import {Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import Swal from 'sweetalert2';

import * as purchasesActions from '../../redux/purchases.actions';
import {ReceptionModel} from '../../models/purchase.model';
import {UserModel} from '../../../users/models/user.model';
import {SimpleModel} from '../../../common/models/simple.model';
import {AppState} from '../../../common/redux/general.reducers';
import {MessageService} from '../../../common/services/message.service';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';

@Component({
    selector: 'app-receptions-update',
    templateUrl: './receptions-update.component.html',
    styleUrls: ['./receptions-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ReceptionsUpdateComponent implements OnInit, OnDestroy {

    reception: ReceptionModel;

    _updateReceptionForm: FormGroup;
    _submitted = false;

    _auth: UserModel;
    _area = 0;

    _delivery_methods: SimpleModel[];

    _payment_format_show = true;

    _products: any[] = [];
    _totals: any[] = [];

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _messageService: MessageService,
                private _dateFormatPipe: DateFormatPipe,
                private _router: Router) {
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate() {
        this._submitted = true;
        if (this._updateReceptionForm.invalid) {
            return;
        }

        let existProductWithoutAmountReceived = false;
        this._products.forEach(product => {
            if (product.amount_received === '0.00') {
                existProductWithoutAmountReceived = true;
                return;
            }
        });

        if (existProductWithoutAmountReceived) {
            const message = 'Un producto tiene la cantidad recibida en 0. ¿Estás seguro de guardar la recepción?';
            Swal.fire(this._messageService.BuildQuestion(message, 'Editar Recepción')).then(
                (result) => {
                    if (result.value) {
                        this.onSave();
                    } else {
                        return;
                    }
                }
            );
        } else {
            this.onSave();
        }
    }

    onSave() {
        const receptionUpdate = {
            'id': this._updateReceptionForm.get('id').value,
            'date': this._updateReceptionForm.get('date').value,
            'document_number': this._updateReceptionForm.get('document_number').value,
            'delivery_method': this._updateReceptionForm.get('delivery_method').value,
            'observations': this._updateReceptionForm.get('observations').value,
            'discount_applied': this._totals[0]['_discountApplied'],
            'subtotal': this._totals[0]['_subTotal'],
            'vat_applied': this._totals[0]['_vatApplied'],
            'total': this._totals[0]['_total'],
            'products': this._products
        };

        this._store.dispatch(purchasesActions.updateReception({params: receptionUpdate}));
    }

    onClose() {
        this._router.navigate(['/purchases/receptions/index']).then();
    }

    get controls() {
        return this._updateReceptionForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._auth = state.auth.auth.user;
                    this._delivery_methods = state.auth.delivery_methods;
                    this.reception = state.purchases.reception;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.updateReceptionComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                    setTimeout(() => {
                        this._router.navigate(['/purchases/receptions/index']).then();
                    }, 300);
                })
        );
    }

    initializeForm(): void {
        const partsOfDate = this.reception.date.split('/');
        const date = new Date(parseInt(
            partsOfDate[2], 0),
            parseInt(partsOfDate[1], 0) - 1,
            parseInt(partsOfDate[0], 0)
        );
        const receptionDate = this._dateFormatPipe.transform(date, 'yyyy-MM-dd');

        const user_employee = this.reception.purchase.user_employee;
        const user_authorize = this.reception.purchase.user_authorize;

        this._updateReceptionForm = new FormGroup({
            'id': new FormControl(this.reception.id, Validators.required),
            'date': new FormControl(receptionDate, Validators.required),
            'document_number': new FormControl(this.reception.document_number, Validators.required),
            'delivery_method': new FormControl(this.reception.delivery_method, Validators.required),
            'purchase_date': new FormControl(this.reception.purchase.date),
            'payment_way': new FormControl(this.reception.purchase.payment_way),
            'payment_format': new FormControl(''),
            'payment_date': new FormControl(''),
            'branch_office': new FormControl(this.reception.purchase.branch_office.name),
            'ticket_type': new FormControl(this.reception.purchase.ticket_type),
            'currency': new FormControl(this.reception.purchase.currency == 'PESOS_MXN' ? 'Pesos MXN' : 'Dolares'),
            'provider': new FormControl(this.reception.purchase.provider.reason_social),
            'rfc': new FormControl(this.reception.purchase.provider.rfc),
            'email': new FormControl(this.reception.purchase.provider.email),
            'cellphone': new FormControl(this.reception.purchase.provider.cellphone),
            'user_employee': new FormControl(user_employee.name + ' ' + user_employee.last_name),
            'user_authorize': new FormControl(user_authorize.name + ' ' + user_authorize.last_name),
            'observations': new FormControl(this.reception.observations)
        });

        if (this.reception.purchase.payment_way === 'CONTADO') {
            this._updateReceptionForm.get('payment_format').setValue(this.reception.purchase.payment_format.description);
            this._payment_format_show = true;
        } else {
            this._updateReceptionForm.get('payment_date').setValue(this.reception.purchase.payment_date);
            this._payment_format_show = false;
        }

        this._area = this.reception.purchase.provider.country.phone_code;


        this.reception.purchase.products.forEach(purchaseProduct => {
            const row = {
                id: purchaseProduct.id,
                description: purchaseProduct.description,
                amount_important: (purchaseProduct.product.unit_measurement.key_sat == 'KGM') ? 'amount_kilograms_received' : 'amount_piece_received',
                amount_piece: purchaseProduct.amount_piece,
                amount_kilograms: purchaseProduct.amount_kilograms,
                price: purchaseProduct.price,
                discount: purchaseProduct.discount,
                discount_applied: purchaseProduct.discount_applied,
                vat: purchaseProduct.vat,
                amount_piece_received: purchaseProduct.amount_piece_received,
                amount_kilograms_received: purchaseProduct.amount_kilograms_received,
                discount_applied_received: purchaseProduct.discount_applied_received,
                subtotal_received: purchaseProduct.subtotal_received,
                vat_applied_received: purchaseProduct.vat_applied_received,
                total_received: purchaseProduct.total_received,
                observations_received: purchaseProduct.observations_received,
                product_id: purchaseProduct.product.id,
                product: purchaseProduct.product
            };
            this._products.push(row);
            this._products = [...this._products];
        });

        this._totals.push({
            _discountApplied: this.reception.discount_applied,
            _subTotal: this.reception.subtotal,
            _vatApplied: this.reception.vat_applied,
            _total: this.reception.total
        });
    }
}
