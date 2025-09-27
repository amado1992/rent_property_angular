import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import Swal from 'sweetalert2';

import { AppState } from '../../../common/redux/general.reducers';
import { ProductModel } from '../../../products/models/product.model';
import { MessageService } from '../../../common/services/message.service';
import * as productsActions from '../../../products/redux/products.actions';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { ProductsNewComponent } from '../../../products/components/products-new/products-new.component';
import { debounce } from 'lodash';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import * as IvaConstants from '../../../common/utils/iva.const';

@Component({
    selector: 'app-services-products',
    templateUrl: './services-products.component.html',
    styleUrls: ['./services-products.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ServicesProductsComponent implements OnChanges, OnInit, OnDestroy {

    @Input() products: any[];
    @Input() totals: any[];
    @Input() productIds: number[];

    @Input() percent: number;
    @Input() totalInitialOnetimeExpense: number;
    @Input() rentalPrice: number;
    @Input() internet: number;
    @Input() branchOfficesId: any;
    @Output() newItemEvent = new EventEmitter<boolean>();

    productsComplete: any[];
    productsCompleteInit: any[];

    _products: ProductModel[];
    _loadingProduct: boolean;

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _modalService: NgbModal,
        private _messageService: MessageService,
        private _dateFormatPipe: DateFormatPipe) {
        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.listeningActions();
    }

    ngOnChanges(changes: SimpleChanges) {
        this.changesGeneralValues()
    }

    ngOnInit(): void {
        this.productsComplete = this.products;
        this.productsCompleteInit = JSON.parse(JSON.stringify(this.products));

        if (this.productIds.length > 0) {
            this.getAllProductsBySearchUpdate()
        }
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
            this.products[id]['product_id'] = null;
            this.products[id]['price'] = 0.00;
            this.products[id]['tax'] = 0.00;
            this.products[id]['amount'] = 0;
            this.products[id]['total'] = 0.00;
            this.products[id]['url_complete'] = '';
            this.products[id]['description'] = '';

            this.initTotal(id)
            this.changesGeneralValues();
            return;
        }

        let iterator = 0;
        const existProduct = this.products.find(function (item) {
            if (item.product_id === event && iterator !== id) {
                return true;
            }
            iterator++;
        });

        if (existProduct) {
            this.products[id]['product_id'] = null;
            this.products[id]['price'] = 0.00;
            this.products[id]['tax'] = 0.00;
            this.products[id]['amount'] = 0;
            this.products[id]['total'] = 0.00;
            this.products[id]['url_complete'] = '';
            this.products[id]['description'] = '';

            this.initTotal(id)
            this.changesGeneralValues();

            Swal.fire(this._messageService.BuildError('El producto ya existe en el listado'));
            return;
        }

        // Only applies when editing.
        if (this.productsCompleteInit.length > 0) {
            let index = 0;
            const productExistsSameIndex = this.productsCompleteInit.find(function (item) {
                if (item.product_id === event && index == id) {
                    return true;
                }
                index++;
            });

            if (productExistsSameIndex) {

                this.products[id]['product_id'] = this.productsCompleteInit[id]['product_id'];
                this.products[id]['price'] = this.productsCompleteInit[id]['price'];
                this.products[id]['amount'] = this.productsCompleteInit[id]['amount'];
                this.products[id]['tax'] = this.productsCompleteInit[id]['tax'];
                this.products[id]['url_complete'] = this.productsCompleteInit[id]['url_complete'];
                this.products[id]['description'] = this.productsCompleteInit[id]['description'];

                this.initTotal(id)
                this.changesGeneralValues();
                return;
            }
        }
        // End only applies when editing.

        const _product = this._products.find(function (product) {
            return product.id === event;
        });

        this.products[id]['product_id'] = _product.id;
        this.products[id]['price'] = _product.sale_price;
        this.products[id]['amount'] = 1;
        this.products[id]['tax'] = IvaConstants.IVA_MEXICO;
        this.products[id]['url_complete'] = _product.url_complete;
        this.products[id]['description'] = _product.description;

        this.initTotal(id)
        this.changesGeneralValues();
    }

    onBlur(who_change, event, id) {
        const val = Number(event.target.value);
        this.products[id][who_change] = parseFloat(val.toFixed(2));
    }

    onChange(who_change, event, id) {
        const val = event.target.value;
        let totalWithoutTax: number = 0, total: number = 0;

        if (['price', 'amount', 'tax'].includes(who_change)) {

            this.products[id][who_change] = parseFloat(Number(val).toFixed(2));

            totalWithoutTax = parseFloat(Number(this.products[id].amount).toFixed(2)) * parseFloat(Number(this.products[id].price).toFixed(2));
            var result = totalWithoutTax * parseFloat(Number(this.products[id].tax).toString()) + totalWithoutTax;
            total = parseFloat(Number(result).toFixed(2));
        }

        this.changeValuesToString(id, total);
        this.changesGeneralValues();
    }

    changeValuesToString(id, total: number) {
        total = Number(total);
        this.products[id]['total'] = parseFloat(total.toFixed(2));
    }

    changesGeneralValues() {
        var totalServicesProducts = 0.00;

        this.products.forEach(product => {
            totalServicesProducts += product.amount * product.price;
        });

        // Total
        this.totals[0]['total_services_products'] = parseFloat(Number(totalServicesProducts).toFixed(2));
        var total = parseFloat(this.rentalPrice.toString()) + parseFloat(this.internet.toString()) + this.totals[0]['total_services_products'];
        total = parseFloat(total.toFixed(2));

        // Fee o percent
        const part = (parseInt(this.percent.toString()) * total) / 100;
        this.totals[0]['fee'] = parseFloat(part.toFixed(2));

        // Subtotal
        const subTotal = total + this.totals[0]['fee'];

        // IVA(VAT) o TAX
        var iva = subTotal * parseFloat(IvaConstants.IVA_MEXICO.toString());
        this.totals[0]['total_tax'] = parseFloat(Number(iva).toFixed(2));
        
        // Total monthly expense
        this.totals[0]['subtotal_monthly_expense_without_tax'] = parseFloat(Number(subTotal).toFixed(2));
        this.totals[0]['total_monthly_expense'] = parseFloat(Number(this.totals[0]['subtotal_monthly_expense_without_tax'] + this.totals[0]['total_tax']).toFixed(2));

        // Total final expense
        var totalMonthlyExpense = Number(this.totals[0]['total_monthly_expense']);
        var totalInitialOnetimeExpense = Number(this.totalInitialOnetimeExpense);
        var totalEnd = Number(totalMonthlyExpense + totalInitialOnetimeExpense).toFixed(2);
        this.totals[0]['total_final_expense'] = parseFloat(totalEnd);
    }

    onAddItem() {
        const row = {
            product_id: null,
            price: 0.00,
            amount: 0,
            tax: 0.00,
            total: 0.00,
            url_complete: '',
            description: ''
        };
        this.productsComplete.push(row);
    }

    deleteItem(id) {
        this.productsComplete.splice(id, 1);
        this.changesGeneralValues();
        this.addNewItem(false);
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
                .pipe(ofType(productsActions.addNewProductComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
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
    }

    getAllProducts() {
        this._loadingProduct = true;
        this._store.dispatch(productsActions.getAllProducts());
    }

    getAllProductsBySearch(event) {

        this._loadingProduct = true;
        var params = {}

        // Validate and convert the search term
        const searchTerm = event.term ? event.term.toString() : '';

        params = {
            search: encodeURIComponent(searchTerm),
            branchOfficesId: this.branchOfficesId
        }

        // Add the array of IDs if not empty
        if (this.productIds.length > 0) {

            this.productIds.join(',')
            params = {
                search: encodeURIComponent(searchTerm),
                products: this.productIds,
                branchOfficesId: this.branchOfficesId
            }
        }

        // Dispatch the action of NgRx
        this._store.dispatch(productsActions.getAllProductsBySearch({ params }));
    }

    getAllProductsBySearchUpdate() {

        this._loadingProduct = true;
        var params = {
            search: "",
            products: this.productIds.join(','),
            branchOfficesId: this.branchOfficesId
        }

        this._store.dispatch(productsActions.getAllProductsBySearch({ params }));
    }

    addNewItem(value: boolean) {
        this.newItemEvent.emit(value);
    }

    initTotal(id) {
        let totalWithoutTax: number = 0, total: number = 0;

        totalWithoutTax = parseFloat(Number(this.products[id].amount).toFixed(2)) * parseFloat(Number(this.products[id].price).toFixed(2));
        var result = totalWithoutTax * parseFloat(Number(this.products[id].tax).toString()) + totalWithoutTax;
        total = parseFloat(Number(result).toFixed(2));
        this.changeValuesToString(id, total);
    }
}
