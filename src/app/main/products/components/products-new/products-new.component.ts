import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import * as catalogsActions from '../../../catalogs/redux/catalogs.actions';
import * as productsActions from '../../redux/products.actions';
import { CatalogueModel } from '../../../catalogs/models/catalogue.model';
import { UnitMeasurementModel } from '../../../common/models/unit-measurement.model';
import { AppState } from '../../../common/redux/general.reducers';
import { SimpleModel } from '../../../common/models/simple.model';
import { HttpEventType } from '@angular/common/http';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import * as generalActions from 'app/main/common/redux/general.actions';
import * as providersActions from '../../../providers/redux/providers.actions';
import { ProviderModel } from 'app/main/providers/models/provider.model';

@Component({
    selector: 'app-products-new',
    templateUrl: './products-new.component.html',
    styleUrls: ['./products-new.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ProductsNewComponent implements OnInit, OnDestroy {

    _addNewProductForm: FormGroup;
    _unit_measurements: UnitMeasurementModel[];
    _categories: SimpleModel[];
    _submitted = false;

    _catalogues: CatalogueModel[];
    _loadingCatalog = false;

    private _subscription = new Subscription();

    image: string = '';
    imageComplete: string = '';
    files: any[] = [];
    urls: any[] = [];
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    _providers: ProviderModel[];
    _loadingProvider = false;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService) {
        this.getAllCatalogs();
        this.getAllProviders();
    }

    ngOnInit(): void {
        this.initializeForm();
        this.listeningActions();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onBlurPrice(action) {
        let price = this._addNewProductForm.get(action).value;
        if (price === '') {
            price = 0;
        }
        this._addNewProductForm.get(action).setValue(parseFloat(price).toFixed(2));
    }

    onCreate(): void {
        this._submitted = true;
        if (this._addNewProductForm.invalid) {
            return;
        }

        const product = {
            'description': this._addNewProductForm.get('product_description').value,
            'purchase_price': this._addNewProductForm.get('product_purchase_price').value,
            'price_level': this._addNewProductForm.get('product_price_level').value,
            'sale_price': this._addNewProductForm.get('product_sale_price').value,
            'weight': 1.00,
            'categorys_id': this._addNewProductForm.get('product_category').value,
            'provider_id': this._addNewProductForm.get('product_provider').value,
            'catalogue_id': this._addNewProductForm.get('product_catalogue').value ?? 4,
            'unit_measurement_id': this._addNewProductForm.get('product_unit_measurement').value,
            'url_image': this.image,
            'name': this._addNewProductForm.get('name').value,
        };

        this._store.dispatch(productsActions.addNewProduct({ params: product }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._addNewProductForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._unit_measurements = state.auth.unit_measurements;
                this._categories = state.auth.product_categories;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(catalogsActions.getAllCatalogsComplete))
                .subscribe(response => {
                    this._catalogues = response.data.data;
                    this._loadingCatalog = false;

                    const catalogue = this._catalogues.find(function (row) {
                        return row.key_sat == '01010101';
                    });
                    
                    this._addNewProductForm.get('product_catalogue').setValue(catalogue.id);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(productsActions.addNewProductComplete))
                .subscribe(response => {
                    this.onClose();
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
                .pipe(ofType(generalActions.fileUploadComplete))
                .subscribe(response => {
                    switch (response.data.type) {
                        case HttpEventType.Sent:
                            this._uploadError = false;
                            this._progress = 0;
                            break;
                        case HttpEventType.ResponseHeader:
                            break;
                        case HttpEventType.UploadProgress:
                            this._progress = Math.round(response.data.loaded / response.data.total * 100);
                            if (this._progress !== 100) {
                                this._barStatus = String(this._progress) + '%';
                            }
                            if (this._progress === 100) {
                                this._barStatus = 'Espere por favor';
                            }
                            break;
                        case HttpEventType.Response:
                            this._barStatus = 'Completado';
                            this._progress = 0;

                            this.image = response.data.body.data.url;
                            this.imageComplete = response.data.body.data.url_complete;

                            setTimeout(() => this._barStatus = null, 1000);
                            return;
                    }
                })
        );
    }

    initializeForm(): void {
        this._addNewProductForm = new FormGroup({
            'product_description': new FormControl(''),
            'product_purchase_price': new FormControl('0.00', Validators.required),
            'product_price_level': new FormControl(0, Validators.required),
            'product_sale_price': new FormControl('0.00', Validators.required),
            'product_category': new FormControl('', Validators.required),
            'product_provider': new FormControl(''),
            'product_catalogue': new FormControl(null, Validators.required),
            'product_unit_measurement': new FormControl(null),
            'name': new FormControl('', Validators.required),
        });
    }

    getAllCatalogs() {
        this._loadingCatalog = true;
        this._store.dispatch(catalogsActions.getAllCatalogs());
    }

    onChangeCategory(event) {

    }

    onSaveFile(event) {
        if (!event.target.files[0]) {
            return;
        }
        const inpF = event.target as HTMLInputElement;

        if ((inpF.files[0] as any)) {
            const input = event.target;
            const file = input.files[0];
            const fileName = (inpF.files[0] as any).name;

            const sizeByte = file.size * 1;
            const result = sizeByte / 1024;
            const sizeKiloByte = parseInt(result + '', 10);

            if (sizeKiloByte > 1024) {
                Swal.fire(this._messageService.BuildError('El tamaño supera el máximo requerido que es de 1MB', 'Oops...')).then(() => {
                });
                return;
            }

            const params = {
                model: 'Order',
                file: file,
                filename: fileName
            };

            this._store.dispatch(generalActions.fileUpload({ params: params }));
        }
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    onResetFile() {
        this.image = '';
        this.imageComplete = ''
        this.files = [];
        this.urls = [];
        this._progress = 0;
        this._uploadError = false;
    }

    onBlurPriceLevel() {
        const price_level = this.controls.product_price_level.value;
        if (price_level === '') {
            this._addNewProductForm.get('product_price_level').setValue(0);
        }
    }

    onChangeTotal(who_change): void {
        const product_purchase_price = this.controls.product_purchase_price.value ? parseFloat(this.controls.product_purchase_price.value) : 0;
        const product_price_level = this.controls.product_price_level.value ? parseFloat(this.controls.product_price_level.value) : 0;
        const product_sale_price = this.controls.product_sale_price.value ? parseFloat(this.controls.product_sale_price.value) : 0;

        if (who_change === 'product_purchase_price') {
            if (product_purchase_price === 0) {
                this._addNewProductForm.get('product_purchase_price').setValue(0);
            }
            const new_sale_price = product_purchase_price + ((product_purchase_price * product_price_level) / 100);
            this._addNewProductForm.get('product_sale_price').setValue(new_sale_price.toFixed(2));
        } else if (who_change === 'product_price_level') {
            const new_sale_price = product_purchase_price + ((product_purchase_price * product_price_level) / 100);
            this._addNewProductForm.get('product_sale_price').setValue(new_sale_price.toFixed(2));
        } else if (who_change === 'product_sale_price') {
            if (product_sale_price === 0) {
                this._addNewProductForm.get('product_sale_price').setValue(0);
            }
            let new_price_level = 0;
            if (product_sale_price > product_purchase_price && product_purchase_price != 0) {
                new_price_level = (product_sale_price - product_purchase_price) * 100 / product_purchase_price;
            }
            this._addNewProductForm.get('product_price_level').setValue(new_price_level.toFixed(0));
        }
    }

    onBlurWeight(action) {
        let weight = this._addNewProductForm.get(action).value;
        if (weight === '') {
            weight = 1;
        }
        this._addNewProductForm.get(action).setValue(parseFloat(weight).toFixed(2));
    }

    getAllProviders() {
        this._loadingProvider = true;
        this._store.dispatch(providersActions.getAllProviders());
    }
}
