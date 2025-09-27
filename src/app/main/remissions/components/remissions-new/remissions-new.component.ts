import {Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import {debounce} from 'lodash';
import Swal from 'sweetalert2';

import {AppState} from '../../../common/redux/general.reducers';
import * as remissionsActions from '../../redux/remissions.actions';
import {ProductModel} from '../../../products/models/product.model';
import {MessageService} from '../../../common/services/message.service';
import {QuotationModel} from '../../../quotations/models/quotation.model';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import * as quotationsActions from '../../../quotations/redux/quotations.actions';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';

@Component({
    selector: 'app-remissions-new',
    templateUrl: './remissions-new.component.html',
    styleUrls: ['./remissions-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class RemissionsNewComponent implements OnInit, OnDestroy {

    _addNewRemissionForm: FormGroup;
    _submitted = false;

    _quotations: QuotationModel[] = [];
    _loadingQuotation: boolean;

    _products: any[] = [];
    _productsAddList: ProductModel[] = [];

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _dateFormatPipe: DateFormatPipe,
                private _router: Router,
                private _messageService: MessageService) {
        this.getAllQuotationsBySearch = debounce(this.getAllQuotationsBySearch, 500);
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

    onChangeQuotation(event) {
        if (!event) {
            this._productsAddList = [];
            this._addNewRemissionForm.get('quotation').setValue('');
            return;
        }

        const _quotation = this._quotations.find(function (quotation) {
            return quotation.id === event;
        });

        if (_quotation.products.length > 0) {
            _quotation.products.forEach(quotationProduct => {
                if (!this._products.find(item => item.product_id === quotationProduct.product.id)) {
                    const row = {
                        id: null,
                        description: quotationProduct.description,
                        amount_piece: quotationProduct.amount_piece,
                        amount_kilograms: quotationProduct.amount_kilograms,
                        product_id: quotationProduct.product.id
                    };
                    this._products.push(row);
                    this._productsAddList.push(quotationProduct.product);
                }
            })
        }
        this._store.dispatch(remissionsActions.addProductsOfList({params: this._productsAddList}));
    }

    onCreate(): void {
        this._submitted = true;
        if (this._addNewRemissionForm.invalid) {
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

        const remission = {
            'date': this._addNewRemissionForm.get('date').value,
            'address': this._addNewRemissionForm.get('address').value,
            'location': this._addNewRemissionForm.get('location').value,
            'receives': this._addNewRemissionForm.get('receives').value,
            'observations': this._addNewRemissionForm.get('observations').value,
            'quotation_id': this._addNewRemissionForm.get('quotation').value,
            'products': this._products
        };

        this._store.dispatch(remissionsActions.addNewRemission({params: remission}));
    }

    onClose() {
        this._router.navigate(['/remissions/index']).then();
    }

    get controls() {
        return this._addNewRemissionForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.getAllQuotationsBySearchComplete))
                .subscribe(response => {
                    this._quotations = response.data.data;
                    this._loadingQuotation = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(remissionsActions.addNewRemissionComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                    setTimeout(() => {
                        this._router.navigate(['/remissions/index']).then();
                    }, 300);
                })
        );
    }

    initializeForm(): void {
        const to_date = this._dateFormatPipe.transform(new Date(), 'yyyy-MM-dd');

        this._addNewRemissionForm = new FormGroup({
            'date': new FormControl(to_date, Validators.required),
            'address': new FormControl('', Validators.required),
            'location': new FormControl('', Validators.required),
            'receives': new FormControl('', Validators.required),
            'observations': new FormControl(''),
            'quotation': new FormControl('')
        });
    }

    getAllQuotationsBySearch(event) {
        this._loadingQuotation = true;
        const params = {
            search: event.term
        }
        this._store.dispatch(quotationsActions.getAllQuotationsBySearch({params: params}));
    }
}
