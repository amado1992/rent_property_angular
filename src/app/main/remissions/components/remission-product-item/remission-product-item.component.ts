import {AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {Actions, ofType} from '@ngrx/effects';
import {Store} from '@ngrx/store';
import {Subscription} from 'rxjs';
import {debounce} from 'lodash';

import {AppState} from '../../../common/redux/general.reducers';
import {ProductModel} from '../../../products/models/product.model';
import * as remissionsActions from '../../redux/remissions.actions';
import {MessageService} from '../../../common/services/message.service';
import * as productsActions from '../../../products/redux/products.actions';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';

@Component({
    selector: 'app-remission-product-item',
    templateUrl: './remission-product-item.component.html',
    styleUrls: ['./remission-product-item.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class RemissionProductItemComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() products: any[];

    productsComplete: any[] = [];
    first = true;

    _products: ProductModel[] = [];
    _loadingProduct: boolean;

    _product_ids = [];

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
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
        }

        const _product = this._products.find(function (product) {
            return product.id === event;
        });

        this.products[id]['product_id'] = _product.id;
        this.products[id]['description'] = _product.description;
        this.products[id]['product'] = _product;
    }

    onBlur(who_change, event, id) {
        const val = event.target.value ? event.target.value.toString() : 0;
        this.products[id][who_change] = parseFloat(val).toFixed(2);
    }

    onChangeDescription(event, id) {
        if (event.target.value) {
            this.products[id]['description'] = event.target.value;
        } else {
            this.products[id]['description'] = this.products[id]['product']['description'];
        }
    }

    onChangeObservation(event, id) {
        if (event.target.value) {
            this.products[id]['observations'] = event.target.value;
        }
    }

    onAddItem() {
        const row = {
            id: null,
            description: null,
            amount_piece: '0.00',
            amount_kilograms: '0.00',
            observations: null,
            product_id: null
        };
        this.productsComplete.push(row);
    }

    deleteItem(id) {
        this.productsComplete.splice(id, 1);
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

        this._subscription.add(
            this._actions$
                .pipe(ofType(remissionsActions.addProductsOfListComplete))
                .subscribe(response => {
                    let products = [...this._products];
                    response.data.forEach(product => {
                        if (!products.find(item => item.id === product.id))
                            products.push(product);
                    });
                    this._products = [...products];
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
