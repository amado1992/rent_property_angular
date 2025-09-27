import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import * as inventoriesActions from '../../redux/inventories.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { InventoryModel } from '../../models/inventory.model';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import { ProductModel } from 'app/main/products/models/product.model';
import * as productsActions from '../../../products/redux/products.actions';

@Component({
    selector: 'app-inventories-update',
    templateUrl: './inventories-update.component.html',
    styleUrls: ['./inventories-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class InventoriesUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    inventory: InventoryModel;
    _updateInventoryForm: FormGroup;
    _submitted = false;

    _use_cfdis: UseCFDIModel[];

    public inventories: any[] = [];

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    productIds: number[] = [];

    private _subscription = new Subscription();

    _products: ProductModel[];
    _loadingProduct: boolean;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal,
        private _dateFormatPipe: DateFormatPipe) {

        this.inventory = new InventoryModel();

        this.getAllProductsBySearch = debounce(this.getAllProductsBySearch, 500);
        this.getBranchOffices();
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.inventory.branchOffices) {
                this._branchsOffices = [this.inventory.branchOffices];
                this._updateInventoryForm.get('branch_offices_id').setValue(this.inventory.branchOffices.id);
                this.onChangeBranchOffices(this.inventory.branchOffices.id);
            }

            if (this.inventory.product) {
                this._products = [this.inventory.product];
                this._updateInventoryForm.get('product_id').setValue(this.inventory.product.id);
            }

            this.setValidators();

        }, 1000);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate() {
        this._submitted = true;

        if (this._updateInventoryForm.invalid) {
            return;
        }
        let id =  this.inventory.id;

        this.inventory = new InventoryModel();
        this.inventory.id = id;
        this.inventory.product_id = this._updateInventoryForm.get('product_id').value;
        this.inventory.branch_offices_id = this._updateInventoryForm.get('branch_offices_id').value;
        this.inventory.quantity = this._updateInventoryForm.get('quantity').value ?? 0;
        this.inventory.sold = this._updateInventoryForm.get('sold').value ?? 0;
        this.inventory.given = this._updateInventoryForm.get('given').value ?? 0;
        this.inventory.sales_price = this._updateInventoryForm.get('sales_price').value;
        this.inventory.purchase_price = this._updateInventoryForm.get('purchase_price').value;
        this.inventory.revenues = this._updateInventoryForm.get('revenues').value;
        
        this._store.dispatch(inventoriesActions.updateInventory({ params: this.inventory }));
    }

    onClose() {
        this._router.navigate(['/inventories/index']).then();
    }

    get controls() {
        return this._updateInventoryForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._use_cfdis = state.auth.use_cfdis;
                    this.inventory = state.inventoriesStore.inventory;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(inventoriesActions.updateInventoryComplete))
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
                .pipe(ofType(branchofficesActions.getAllBranchOfficesComplete))
                .subscribe(response => {
                    this._branchsOffices = response.data.data;
                    this._loadingBranchOffices = false;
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
        this._updateInventoryForm = new FormGroup({
            'product_id': new FormControl(this.inventory.product_id, Validators.required),
            'branch_offices_id': new FormControl(this.inventory.branch_offices_id, Validators.required),
            'quantity': new FormControl(this.inventory.quantity, Validators.required),
            'sold': new FormControl(this.inventory.sold ?? 0),
            'given': new FormControl(this.inventory.given),
            'sales_price': new FormControl(this.inventory.sales_price),
            'purchase_price': new FormControl(this.inventory.purchase_price),
            'revenues': new FormControl(this.inventory.revenues),
        });
    }

    setValidators() {
    }

    getBranchOffices() {
        this._loadingBranchOffices = true;
        this._store.dispatch(branchofficesActions.getAllBranchOffices());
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

    updateDto() {
        this.inventory = Object.assign(this.inventory, this._updateInventoryForm.value);
    }

    onChangeSelectedProduct(event) {

    }
}
