import { Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { AppState } from '../../../common/redux/general.reducers';
import * as catalogsActions from '../../../catalogs/redux/catalogs.actions';
import { ProductModel } from '../../models/product.model';
import * as productsActions from '../../redux/products.actions';
import { SimpleModel } from '../../../common/models/simple.model';
import { UnitMeasurementModel } from '../../../common/models/unit-measurement.model';
import { CatalogueModel } from '../../../catalogs/models/catalogue.model';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import * as generalActions from 'app/main/common/redux/general.actions';
import { HttpEventType } from '@angular/common/http';
import * as providersActions from '../../../providers/redux/providers.actions';
import { ProviderModel } from 'app/main/providers/models/provider.model';
import { FileModel } from 'app/main/common/models/file.model';

@Component({
    selector: 'app-products-update',
    templateUrl: './products-update.component.html',
    styleUrls: ['./products-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class ProductsUpdateComponent implements OnInit, OnDestroy {

    MAX_SIZE_MB: number = 200; // MB
    MAX_COUNT_FILE: number = 20;

    @Input() product: ProductModel;
    _updateProductForm: FormGroup;
    _unit_measurements: UnitMeasurementModel[];
    _categories: SimpleModel[];
    _submitted = false;

    _catalogues: CatalogueModel[];
    _loadingCatalog = false;

    _providers: ProviderModel[];
    _loadingProvider = false;

    private _subscription = new Subscription();

    files: any[] = [];
    anyFiles: FileModel[] = [];
    fileDto: FileModel;
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    autoplay: boolean = false;
    controlsVideo: boolean = true;
    loop: boolean = false;
    selectedFile: string | null = null;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService) {
        this.getAllCatalogs();
        this.getAllProviders();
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

    onBlurPrice(action) {
        let price = this._updateProductForm.get(action).value;
        if (price === '') {
            price = 0;
        }
        this._updateProductForm.get(action).setValue(parseFloat(price).toFixed(2));
    }

    onUpdate(): void {
        this._submitted = true;
        if (this._updateProductForm.invalid) {
            return;
        }

        const productUpdate = {
            'id': this._updateProductForm.get('id').value,
            'description': this._updateProductForm.get('product_description').value,
            'purchase_price': this._updateProductForm.get('product_purchase_price').value,
            'price_level': this._updateProductForm.get('product_price_level').value,
            'sale_price': this._updateProductForm.get('product_sale_price').value,
            'weight': 1.00,
            'categorys_id': this._updateProductForm.get('product_category').value,
            'provider_id': this._updateProductForm.get('product_provider').value,
            'catalogue_id': this._updateProductForm.get('product_catalogue').value,
            'unit_measurement_id': this._updateProductForm.get('product_unit_measurement').value,
            'name': this._updateProductForm.get('name').value,
            'any_files': this.anyFiles
        };

        this._store.dispatch(productsActions.updateProduct({ params: productUpdate }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._updateProductForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._unit_measurements = state.auth.unit_measurements;
                this._categories = state.auth.product_categories;

                this.MAX_SIZE_MB = state.auth.info_file[1].max_sum_size_img_mb
                this.MAX_COUNT_FILE = state.auth.info_file[3].max_count_img
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(catalogsActions.getAllCatalogsComplete))
                .subscribe(response => {
                    this._catalogues = response.data.data;
                    this._loadingCatalog = false;
                    this._updateProductForm.get('product_catalogue').setValue(this.product.catalogue?.id);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(productsActions.updateProductComplete))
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
                    this._updateProductForm.get('product_provider').setValue(this.product.provider?.id);
                })
        );
        
        this._subscription.add(
            this._actions$
                .pipe(ofType(generalActions.fileUploadMultipleComplete))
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

                            this.files = [...response.data.body.data]

                            for (let i = 0; i < this.files.length; i++) {
                                this.fileDto = new FileModel();

                                this.fileDto.url = this.files[i].url;
                                this.fileDto.url_complete = this.files[i].url_complete;
                                this.fileDto.name = this.files[i].name;
                                this.fileDto.mime_type = this.files[i].mime_type;
                                this.fileDto.folder_name = this.files[i].folder_name;

                                this.anyFiles.push(this.fileDto);
                            }

                            setTimeout(() => this._barStatus = null, 1000);
                            return;
                    }
                })
        );
    }

    initializeForm(): void {
        this._updateProductForm = new FormGroup({
            'id': new FormControl(this.product.id, Validators.required),
            'product_description': new FormControl(this.product.description),
            'product_purchase_price': new FormControl(this.product.purchase_price, Validators.required),
            'product_price_level': new FormControl(this.product.price_level, Validators.required),
            'product_sale_price': new FormControl(this.product.sale_price, Validators.required),
            'product_category': new FormControl(this.product.categorys_id, Validators.required),
            'product_provider': new FormControl(''),
            'product_catalogue': new FormControl('', Validators.required),
            'product_unit_measurement': new FormControl(this.product.unit_measurement?.id, Validators.required),
            'name': new FormControl(this.product.name, Validators.required)
        });

        this.anyFiles = JSON.parse(JSON.stringify(this.product.any_files));
    }

    getAllCatalogs() {
        this._loadingCatalog = true;
        this._store.dispatch(catalogsActions.getAllCatalogs());
    }

    onChangeCategory(event) {

    }

    onSaveFileMultiple(event) {

        if (event.target.files.length == 0) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const files = input.files;

        if (files && files.length > (this.MAX_COUNT_FILE - this.anyFiles.length)) {
            Swal.fire(this._messageService.BuildError(`Solo puedes subir un máximo de ${this.MAX_COUNT_FILE} archivos`, 'Máximo de archivos')).then(() => {
            });
            input.value = "";
            return;
        }

        const data = new FormData();
        let totalSizeMB = 0;

        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            totalSizeMB += file.size / (1024 * 1024);

            const fileSizeInMB = file.size / (1024 * 1024); // Bytes → MB
            if (fileSizeInMB > this.MAX_SIZE_MB) {
                Swal.fire(this._messageService.BuildError(`El archivo ${file.name} excede ${this.MAX_SIZE_MB}MB (Tamaño: ${fileSizeInMB.toFixed(2)} MB)`, 'Tamaño del archivo')).then(() => {
                });
                return;
            }

            if (totalSizeMB > this.MAX_SIZE_MB) {
                Swal.fire({
                    icon: 'error',
                    title: 'Límite excedido',
                    text: `El tamaño total (${totalSizeMB.toFixed(2)} MB) supera los ${this.MAX_SIZE_MB} MB permitidos.`,
                });
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'Product');
        data.append("folder_name", this.product.folder_name);

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    onResetFile() {
        this.files = [];
        this.anyFiles = [];
        this._progress = 0;
        this._uploadError = false;
    }

    getAllProviders() {
        this._loadingProvider = true;
        this._store.dispatch(providersActions.getAllProviders());
    }

    onBlurPriceLevel() {
        const price_level = this.controls.product_price_level.value;
        if (price_level === '') {
            this._updateProductForm.get('product_price_level').setValue(0);
        }
    }

    onChangeTotal(who_change): void {
        const product_purchase_price = this.controls.product_purchase_price.value ? parseFloat(this.controls.product_purchase_price.value) : 0;
        const product_price_level = this.controls.product_price_level.value ? parseFloat(this.controls.product_price_level.value) : 0;
        const product_sale_price = this.controls.product_sale_price.value ? parseFloat(this.controls.product_sale_price.value) : 0;

        if (who_change === 'product_purchase_price') {
            if (product_purchase_price === 0) {
                this._updateProductForm.get('product_purchase_price').setValue(0);
            }
            const new_sale_price = product_purchase_price + ((product_purchase_price * product_price_level) / 100);
            this._updateProductForm.get('product_sale_price').setValue(new_sale_price.toFixed(2));
        } else if (who_change === 'product_price_level') {
            const new_sale_price = product_purchase_price + ((product_purchase_price * product_price_level) / 100);
            this._updateProductForm.get('product_sale_price').setValue(new_sale_price.toFixed(2));
        } else if (who_change === 'product_sale_price') {
            if (product_sale_price === 0) {
                this._updateProductForm.get('product_sale_price').setValue(0);
            }
            let new_price_level = 0;
            if (product_sale_price > product_purchase_price && product_purchase_price != 0) {
                new_price_level = (product_sale_price - product_purchase_price) * 100 / product_purchase_price;
            }
            this._updateProductForm.get('product_price_level').setValue(new_price_level.toFixed(0));
        }
    }

    onBlurWeight(action) {
        let weight = this._updateProductForm.get(action).value;
        if (weight === '') {
            weight = 1;
        }
        this._updateProductForm.get(action).setValue(parseFloat(weight).toFixed(2));
    }

    previewFile(url: string) {
        this.selectedFile = url;
    }

    deleteImage(index: number, event: Event): void {
        event.stopPropagation();
        this.anyFiles.splice(index, 1);
    }

    // Métodos para determinar el tipo de archivo
    isDocument(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['pdf', 'doc', 'docx'].includes(ext || '');
    }

    isImage(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['jpeg', 'jpg', 'png', 'gif', 'svg'].includes(ext || '');
    }

    isVideo(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['mp4', 'mov', 'avi', 'webm'].includes(ext || '');
    }

    // Obtener el nombre del archivo sin la ruta
    getFileName(url: string): string {
        return url.split('/').pop() || 'documento';
    }

    // Obtener el tipo MIME para videos
    getVideoType(url: string): string {
        const ext = url.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'mp4': return 'video/mp4';
            case 'mov': return 'video/quicktime';
            case 'avi': return 'video/x-msvideo';
            case 'webm': return 'video/webm';
            default: return 'video/mp4';
        }
    }

    downloadFile(url: string, filename: string) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = filename;
        link.click();
    }

    isWordFile(url: string): boolean {
        if (!url) return false;
        const lowerUrl = url.toLowerCase();
        return lowerUrl.endsWith('.doc') || lowerUrl.endsWith('.docx');
    }

    isPdfFile(url: string): boolean {
        if (!url) return false;
        const lowerUrl = url.toLowerCase();
        return lowerUrl.endsWith('.pdf');
    }

    setAsPostImage(index: number, event: Event): void {
        const shouldBeMainImage = (event.target as HTMLInputElement).checked;

        // 1. Resetear todas las imágenes
        this.anyFiles.forEach(file => file.post_image = false);

        // 2. Si el checkbox estaba marcado, hacer esta imagen la principal
        if (shouldBeMainImage) {
            this.anyFiles[index].post_image = true;
        }
        // Si estaba desmarcado, no hacer nada más (todas quedan en false)
    }
}
