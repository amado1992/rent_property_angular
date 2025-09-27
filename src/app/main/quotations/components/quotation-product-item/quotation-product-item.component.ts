import {AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import {debounce} from 'lodash';

import {AppState} from '../../../common/redux/general.reducers';
import {ProductModel} from '../../../products/models/product.model';
import {MessageService} from '../../../common/services/message.service';
import * as productsActions from '../../../products/redux/products.actions';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';
import {ProductsNewComponent} from '../../../products/components/products-new/products-new.component';

@Component({
    selector: 'app-quotation-product-item',
    templateUrl: './quotation-product-item.component.html',
    styleUrls: ['./quotation-product-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class QuotationProductItemComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() products: any[];
    @Input() totals: any[];

    productsComplete: any[] = [];
    first = true;

    _products: ProductModel[] = [];
    _loadingProduct: boolean;

    _product_ids = [];

    _permissions = {
        'create': 'product.products.create'
    };

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _modalService: NgbModal,
                private _messageService: MessageService) {
        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.listeningActions();
    }

    ngOnInit(): void {
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.first) {
                if (this.products.length > 0) {
                    this.products.forEach(prod => {
                        if (!this._product_ids.includes(prod.product.id)) {
                            this._product_ids.push(prod.product.id);
                            this._products.push(prod.product);
                        }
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

    public trackItem(index, item) {
        return +index;
    }

    onChangeSelectedProduct(event, id) {
        if (!event) {
            this.products[id]['product_id'] = '';
            this.products[id]['description'] = '';
            this.products[id]['text_long'] = '';
            this.products[id]['unit_measurement'] = '';
            this.products[id]['percent'] = '0';
            this.products[id]['price'] = '0.00';
            this.products[id]['discount_applied'] = '0.00';
            this.products[id]['subtotal'] = '0.00';
            this.products[id]['vat_applied'] = '0.00';
            this.products[id]['total'] = '0.00';
            this.changesGeneralValues();
            return;
        }

        const _product = this._products.find(function (product) {
            return product.id === event;
        });

        this.products[id]['product_id'] = _product.id;
        this.products[id]['description'] = _product.description;
        this.products[id]['unit_measurement'] = _product.unit_measurement.description;
        this.products[id]['price'] = _product.sale_price;
        this.products[id]['product'] = _product;

        if (_product.unit_measurement.key_sat == 'KGM') {
            this.products[id]['amount_important'] = 'amount_kilograms';
            this.products[id]['read_only_percent'] = false;
        } else {
            this.products[id]['amount_important'] = 'amount_piece';
            this.products[id]['read_only_percent'] = true;
            this.products[id]['percent'] = 0;
        }

        const price = +_product.sale_price;
        const subtotal = +this.products[id][this.products[id]['amount_important']] * price;
        const discount_applied = subtotal * (+this.products[id]['discount'] / 100);
        const subtotalWithDiscountApplied = subtotal - +discount_applied;
        const vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
        const total = subtotalWithDiscountApplied + vat_applied;

        this.changeValuesToString(id, discount_applied, subtotalWithDiscountApplied, vat_applied, total);
        this.changesGeneralValues();
    }

    onBlur(who_change, event, id) {
        const val = event.target.value ? event.target.value.toString() : 0;
        this.products[id][who_change] = parseFloat(val).toFixed(2);
    }

    onBlurPercent(event, id) {
        this.products[id]['percent'] = event.target.value ? event.target.value : 0
    }

    onBlurDiscount(event, id) {
        this.products[id]['discount'] = event.target.value ? event.target.value : 0;
    }

    onBlurVat(event, id) {
        this.products[id]['vat'] = event.target.value ? event.target.value : 0;
    }

    onChangeDescription(event, id) {
        if (event.target.value) {
            this.products[id]['description'] = event.target.value;
        } else {
            this.products[id]['description'] = this.products[id]['product']['description'];
        }
    }

    onChangeTextLong(event, id) {
        if (event.target.value) {
            this.products[id]['text_long'] = event.target.value;
        }
    }

    onChangeObservation(event, id) {
        if (event.target.value) {
            this.products[id]['observations'] = event.target.value;
        }
    }

    onChange(who_change, event, id) {
        let percent = 0;
        let price = 0;
        let discount_applied = 0;
        let subtotal = 0;
        let subtotalWithDiscountApplied = 0;
        let vat_applied = 0;
        let total = 0;

        const val = event.target.value ? event.target.value : 0;
        switch (who_change) {
            case 'percent':
                this.products[id]['amount_kilograms'] = +this.products[id]['amount_piece'] * +this.products[id]['product'].weight;
                if (this.products[id]['amount_important'] == 'amount_kilograms') {
                    percent = +this.products[id]['amount_kilograms'] * (val / 100);
                    this.products[id]['amount_kilograms'] = +this.products[id]['amount_kilograms'] + +percent;
                }
                price = +this.products[id]['price'];
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+this.products[id]['discount'] / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
                total = subtotalWithDiscountApplied + vat_applied;
                break;
            case 'price':
                price = val;
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+this.products[id]['discount'] / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
                total = subtotalWithDiscountApplied + vat_applied;
                break;
            case 'amount_piece':
                price = +this.products[id]['price'];
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+this.products[id]['discount'] / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
                total = subtotalWithDiscountApplied + vat_applied;

                this.products[id]['amount_kilograms'] = +val * +this.products[id]['product'].weight;
                if (this.products[id]['amount_important'] == 'amount_kilograms') {
                    percent = +this.products[id]['amount_kilograms'] * (+this.products[id]['percent'] / 100);
                    this.products[id]['amount_kilograms'] = +this.products[id]['amount_kilograms'] + +percent;
                }
                break;
            case 'amount_kilograms':
                if (this.products[id]['amount_important'] == 'amount_kilograms') {
                    percent = +val * (+this.products[id]['percent'] / 100);
                    this.products[id]['amount_kilograms'] = +val + +percent;
                }
                price = +this.products[id]['price'];
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+this.products[id]['discount'] / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
                total = subtotalWithDiscountApplied + vat_applied;
                break;
            case 'discount':
                price = +this.products[id]['price'];
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+val / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (+this.products[id]['vat'] / 100);
                total = subtotalWithDiscountApplied + vat_applied;
                break;
            case 'vat':
                price = +this.products[id]['price'];
                subtotal = +this.products[id][this.products[id]['amount_important']] * price;
                discount_applied = subtotal * (+this.products[id]['discount'] / 100);
                subtotalWithDiscountApplied = subtotal - +discount_applied;
                vat_applied = subtotalWithDiscountApplied * (val / 100);
                total = subtotalWithDiscountApplied + vat_applied;
                break;
            default:
                break;
        }

        this.products[id]['amount_piece'] = parseFloat(this.products[id]['amount_piece']).toFixed(2);
        this.products[id]['amount_kilograms'] = parseFloat(this.products[id]['amount_kilograms']).toFixed(2);
        this.products[id]['price'] = parseFloat(price.toString()).toFixed(2);
        this.changeValuesToString(id, discount_applied, subtotalWithDiscountApplied, vat_applied, total);
        this.changesGeneralValues();
    }

    changeValuesToString(id, discount_applied, subtotalWithDiscountApplied, vat_applied, total) {
        this.products[id]['discount_applied'] = parseFloat(discount_applied.toString()).toFixed(2);
        this.products[id]['subtotal'] = parseFloat(subtotalWithDiscountApplied.toString()).toFixed(2);
        this.products[id]['vat_applied'] = parseFloat(vat_applied.toString()).toFixed(2);
        this.products[id]['total'] = parseFloat(total.toString()).toFixed(2);
    }

    changesGeneralValues() {
        let productTotalAmountPiece = 0;
        let productTotalAmountKilograms = 0;
        let productDiscountApplied = 0;
        let productSubTotal = 0;
        let productVatApplied = 0;
        let productTotal = 0;

        let amount = 0;
        this.products.forEach(product => {
            amount = product.amount_important == 'amount_piece' ? +product.amount_piece : +product.amount_kilograms;

            const price = +product.price;
            const subtotal = +amount * price;
            const subtotalWithDiscountApplied = subtotal - +product.discount_applied;
            const vat_applied = subtotalWithDiscountApplied * (+product.vat / 100);
            const total = subtotalWithDiscountApplied + vat_applied;

            productTotalAmountPiece += +product.amount_piece;
            productTotalAmountKilograms += +product.amount_kilograms;
            productDiscountApplied += +product.discount_applied;
            productSubTotal += subtotalWithDiscountApplied;
            productVatApplied += vat_applied;
            productTotal += total;
        });

        this.totals[0]['_totalAmountPiece'] = parseFloat(productTotalAmountPiece.toString()).toFixed(2);
        this.totals[0]['_totalAmountKilograms'] = parseFloat(productTotalAmountKilograms.toString()).toFixed(2);
        this.totals[0]['_discountApplied'] = parseFloat(productDiscountApplied.toString()).toFixed(2);
        this.totals[0]['_subTotal'] = parseFloat(productSubTotal.toString()).toFixed(2);
        this.totals[0]['_vatApplied'] = parseFloat(productVatApplied.toString()).toFixed(2);
        this.totals[0]['_total'] = parseFloat(productTotal.toString()).toFixed(2);
    }

    onAddItem() {
        const row = {
            id: null,
            description: null,
            text_long: null,
            unit_measurement: null,
            read_only_percent: false,
            percent: 0,
            amount_important: 'amount_piece',
            amount_piece: '0.00',
            amount_kilograms: '0.00',
            price: '0.00',
            discount: 0,
            discount_applied: '0.00',
            subtotal: '0.00',
            vat: 16,
            vat_applied: '0.00',
            total: '0.00',
            observations: null,
            product_id: null
        };

        this.productsComplete.push(row);
    }

    deleteItem(id) {
        this.productsComplete.splice(id, 1);
        this.changesGeneralValues();
    }

    onModalNewProductOpen() {
        this._modalService.open(ProductsNewComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        });
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(productsActions.getAllProductsBySearchComplete))
                .subscribe(response => {
                    this._products = response.data.data;
                    this._loadingProduct = false;
                })
        );
    }

    getAllProductsBySearch(event) {
        this._loadingProduct = true;
        const params = {
            search: event.term
        }
        this._store.dispatch(productsActions.getAllProductsBySearch({params: params}));
    }
}
