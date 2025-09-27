import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode, id } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import { AppState } from '../../../common/redux/general.reducers';
import * as inventoriesActions from '../../redux/inventories.actions';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import { InventoryModel } from '../../models/inventory.model';
import * as generalActions from 'app/main/common/redux/general.actions';
import { ProductModel } from 'app/main/products/models/product.model';
import * as productsActions from '../../../products/redux/products.actions';

@Component({
    selector: 'app-inventories-new',
    templateUrl: './inventories-new.component.html',
    styleUrls: ['./inventories-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class InventoriesNewComponent implements OnInit, OnDestroy {

    _addNewInventoryForm: FormGroup;
    _submitted = false;

    _use_cfdis: UseCFDIModel[];

    public inventories: any[] = [];

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    private _subscription = new Subscription();

    inventory: InventoryModel;

    _area: number = 52;
    productIds: number[] = [];

    _products: ProductModel[];
    _loadingProduct: boolean;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal) {

        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.getBranchOffices()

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

    getBranchOffices() {
        this._loadingBranchOffices = true;
        this._store.dispatch(branchofficesActions.getAllBranchOffices());
    }

    onCreate() {
        this._submitted = true;
        if (this._addNewInventoryForm.invalid) {
            return;
        }
        this.updateDto();
        this._store.dispatch(inventoriesActions.addNewInventory({ params: this.inventory }));
    }

    onClose() {
        this._router.navigate(['/inventories/index']).then();
    }

    get controls() {
        return this._addNewInventoryForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._use_cfdis = state.auth.use_cfdis;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(branchofficesActions.getAllBranchOfficesComplete))
                .subscribe(response => {
                    this._branchsOffices = response.data.data;
                    this._loadingBranchOffices = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(inventoriesActions.addNewInventoryComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                    setTimeout(() => {
                        this._router.navigate(['/inventories/index']).then();
                    }, 300);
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

    initializeForm(): void {
        this.inventory = new InventoryModel();
        this._addNewInventoryForm = new FormGroup({
            'product_id': new FormControl('', Validators.required),
            'branch_offices_id': new FormControl('', Validators.required),
            'quantity': new FormControl('', Validators.required),
            'sold': new FormControl(''),
            'given': new FormControl(''),
            'sales_price': new FormControl(''),
            'purchase_price': new FormControl(''),
            'revenues': new FormControl(''),
        });

        this.updateForm();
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
                model: 'inventory',
                file: file,
                filename: fileName
            };
            this._store.dispatch(generalActions.fileUpload({ params: params }));
        }
    }

    onSaveFileMultiple(event) {

        if (event.target.files.length == 0) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const files = input.files;

        if (files && files.length > 2) {
            Swal.fire(this._messageService.BuildError('Solo puedes subir un máximo de dos archivos', 'Oops...')).then(() => {
            });
            input.value = "";
            return;
        }

        const data = new FormData();
        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            const fileName = file.name;

            const sizeByte = file.size * 1;
            const result = sizeByte / 1024;
            const sizeKiloByte = parseInt(result + '', 10);

            if (sizeKiloByte > 1024) {
                Swal.fire(this._messageService.BuildError('El tamaño supera el máximo requerido que es de 1MB', 'Oops...')).then(() => {
                });
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'inventory');
        data.append("folio", '0');
        data.append('_method', 'POST')

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    getAllProductsBySearch(event) {
        this._loadingProduct = true;
        var params = {}

        // Validate and convert the search term
        const searchTerm = event.term ? event.term.toString() : '';

        params = {
            search: searchTerm
        }

        // Add the array of IDs if not empty
        if (this.productIds.length > 0) {

            this.productIds.join(',')
            params = {
                search: searchTerm,
                products: this.productIds
            }
        }

        // Dispatch the action of NgRx
        this._store.dispatch(productsActions.getAllProductsBySearch({ params }));
    }

    onChangeSelectedProduct(event) { }

    updateDto() {
        this.inventory = new InventoryModel();
        this.inventory = Object.assign(this.inventory, this._addNewInventoryForm.value);
    }

    onChangeBranchOffices(event) {
        if (!event) {
            this._branchOffices = null;
            return;
        }
        this._branchOffices = this._branchsOffices.find(function (branchOffices) {
            return branchOffices.id === event;
        });
    }

    updateForm() {
        this._addNewInventoryForm.patchValue({
            product_id: this.inventory.product_id,
            branch_offices_id: this.inventory.branch_offices_id,
            quantity: this.inventory.quantity,
            sold: this.inventory.sold,
            given: this.inventory.given,
            sales_price: this.inventory.sales_price,
            purchase_price: this.inventory.purchase_price,
            revenues: this.inventory.revenues
        });
    }
}
