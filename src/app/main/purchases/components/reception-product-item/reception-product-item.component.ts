import {AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import Swal from 'sweetalert2';

import {AppState} from '../../../common/redux/general.reducers';
import {ProductModel} from '../../../products/models/product.model';
import {MessageService} from '../../../common/services/message.service';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';

@Component({
    selector: 'app-reception-product-item',
    templateUrl: './reception-product-item.component.html',
    styleUrls: ['./reception-product-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ReceptionProductItemComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() products: any[];
    @Input() totals: any[];

    productsComplete: any[] = [];
    first = true;

    _products: ProductModel[] = [];
    _loadingProduct: boolean;

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _modalService: NgbModal,
                private _messageService: MessageService) {
    }

    ngOnInit(): void {
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.first) {
                if (this.products.length > 0) {
                    this.products.forEach(prod => {
                        this._products.push(prod.product);
                    });
                }
                this.productsComplete = this.products;
                this.first = false;
            }
        }, 0);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onBlur(who_change, event, id) {
        const val = event.target.value ? event.target.value.toString() : 0;
        this.products[id][who_change] = parseFloat(val).toFixed(2);
    }

    onChangeObservation(event, id) {
        if (event.target.value) {
            this.products[id]['observations_received'] = event.target.value;
        }
    }

    onChange(who_change, event, id) {
        switch (who_change) {
            case 'amount_piece_received':
                if (!this.products[id]['amount_piece_received']) {
                    this.products[id]['amount_piece_received'] = 0;
                }
                if (+this.products[id]['amount_piece_received'] > +this.products[id]['amount_piece']) {
                    this.products[id]['amount_piece_received'] = parseFloat('0').toFixed(2);
                    Swal.fire(this._messageService.BuildError('La cantidad recibida de piezas no puede ser mayor que la cantidad comprada.'));
                    return;
                }

                break;
            case 'amount_kilograms_received':
                if (!this.products[id]['amount_kilograms_received']) {
                    this.products[id]['amount_kilograms_received'] = 0;
                }
                if (+this.products[id]['amount_kilograms_received'] > +this.products[id]['amount_kilograms']) {
                    this.products[id]['amount_kilograms_received'] = parseFloat('0').toFixed(2);
                    Swal.fire(this._messageService.BuildError('La cantidad recibida de kilogramos no puede ser mayor que la cantidad comprada.'));
                    return;
                }

                break;
            default:
                break;
        }

        const price = +this.products[id]['price'];
        const subtotal_received = +this.products[id][this.products[id]['amount_important']] * price;
        const discount_applied_received = subtotal_received * (+this.products[id]['discount'] / 100);
        const subtotalWithDiscountAppliedReceived = subtotal_received - +discount_applied_received;
        const vat_applied_received = subtotalWithDiscountAppliedReceived * (+this.products[id]['vat'] / 100);
        const total_received = subtotalWithDiscountAppliedReceived + vat_applied_received;

        this.changeValuesToString(id, discount_applied_received, subtotalWithDiscountAppliedReceived, vat_applied_received, total_received);
        this.changesGeneralValues();
    }

    changeValuesToString(id, discount_applied_received, subtotalWithDiscountAppliedReceived, vat_applied_received, total_received) {
        this.products[id]['discount_applied_received'] = parseFloat(discount_applied_received.toString()).toFixed(2);
        this.products[id]['subtotal_received'] = parseFloat(subtotalWithDiscountAppliedReceived.toString()).toFixed(2);
        this.products[id]['vat_applied_received'] = parseFloat(vat_applied_received.toString()).toFixed(2);
        this.products[id]['total_received'] = parseFloat(total_received.toString()).toFixed(2);
    }

    changesGeneralValues() {
        let productDiscountAppliedReceived = 0;
        let productSubTotalReceived = 0;
        let productVatAppliedReceived = 0;
        let productTotalReceived = 0;

        let amount = 0;
        this.products.forEach(product => {
            amount = product.amount_important == 'amount_piece_received' ? +product.amount_piece_received : +product.amount_kilograms_received;

            const price = +product.price;
            const subtotal_received = +amount * price;
            const subtotalWithDiscountAppliedReceived = subtotal_received - +product.discount_applied_received;
            const vat_applied_received = subtotalWithDiscountAppliedReceived * (+product.vat / 100);
            const total_received = subtotalWithDiscountAppliedReceived + vat_applied_received;

            productDiscountAppliedReceived += +product.discount_applied_received;
            productSubTotalReceived += subtotalWithDiscountAppliedReceived;
            productVatAppliedReceived += vat_applied_received;
            productTotalReceived += total_received;
        });

        this.totals[0]['_discountApplied'] = parseFloat(productDiscountAppliedReceived.toString()).toFixed(2);
        this.totals[0]['_subTotal'] = parseFloat(productSubTotalReceived.toString()).toFixed(2);
        this.totals[0]['_vatApplied'] = parseFloat(productVatAppliedReceived.toString()).toFixed(2);
        this.totals[0]['_total'] = parseFloat(productTotalReceived.toString()).toFixed(2);
    }
}
