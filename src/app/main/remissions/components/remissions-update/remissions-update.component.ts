import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {Subscription} from 'rxjs';
import {debounce} from 'lodash';
import Swal from 'sweetalert2';

import {RemissionModel} from '../../models/remission.model';
import {AppState} from '../../../common/redux/general.reducers';
import * as remissionsActions from '../../redux/remissions.actions';
import {ProductModel} from '../../../products/models/product.model';
import {MessageService} from '../../../common/services/message.service';
import {QuotationModel} from '../../../quotations/models/quotation.model';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import * as quotationsActions from '../../../quotations/redux/quotations.actions';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';

@Component({
    selector: 'app-remissions-update',
    templateUrl: './remissions-update.component.html',
    styleUrls: ['./remissions-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class RemissionsUpdateComponent implements OnInit {

    remission: RemissionModel;
    _updateRemissionForm: FormGroup;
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
            this._updateRemissionForm.get('quotation').setValue('');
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

    onUpdate(): void {
        this._submitted = true;
        if (this._updateRemissionForm.invalid) {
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
            'id': this._updateRemissionForm.get('id').value,
            'date': this._updateRemissionForm.get('date').value,
            'address': this._updateRemissionForm.get('address').value,
            'location': this._updateRemissionForm.get('location').value,
            'receives': this._updateRemissionForm.get('receives').value,
            'observations': this._updateRemissionForm.get('observations').value,
            'quotation_id': this._updateRemissionForm.get('quotation').value,
            'products': this._products
        };

        this._store.dispatch(remissionsActions.updateRemission({params: remission}));
    }

    onClose() {
        this._router.navigate(['/remissions/index']).then();
    }

    get controls() {
        return this._updateRemissionForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this.remission = state.remissions.remission;
                }
            })
        );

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
                .pipe(ofType(remissionsActions.updateRemissionComplete))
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
        const remissionDate = this.convertToDate(this.remission.date);
        const remissionDateFormat = this._dateFormatPipe.transform(remissionDate, 'yyyy-MM-dd');

        this._updateRemissionForm = new FormGroup({
            'id': new FormControl(this.remission.id, Validators.required),
            'date': new FormControl(remissionDateFormat, Validators.required),
            'address': new FormControl(this.remission.address, Validators.required),
            'location': new FormControl(this.remission.location, Validators.required),
            'receives': new FormControl(this.remission.receives, Validators.required),
            'observations': new FormControl(this.remission.observations),
            'quotation': new FormControl('')
        });

        if(this.remission.quotation) {
            this._quotations.push(this.remission.quotation);
            this._updateRemissionForm.get('quotation').setValue(this.remission.quotation.id);
        }

        this.remission.products.forEach(remissionProduct => {
            const row = {
                id: remissionProduct.id,
                description: remissionProduct.description,
                amount_piece: remissionProduct.amount_piece,
                amount_kilograms: remissionProduct.amount_kilograms,
                observations: remissionProduct.observations,
                product_id: remissionProduct.product.id,
                product: remissionProduct.product
            };
            this._products.push(row);
            this._products = [...this._products];
        });
    }

    getAllQuotationsBySearch(event) {
        this._loadingQuotation = true;
        const params = {
            search: event.term
        }
        this._store.dispatch(quotationsActions.getAllQuotationsBySearch({params: params}));
    }

    convertToDate(dateTime: string) {
        const partsOfDate = dateTime.split('/');
        return new Date(
            parseInt(partsOfDate[2], 0),
            parseInt(partsOfDate[1], 0) - 1,
            parseInt(partsOfDate[0], 0)
        );
    }
}
