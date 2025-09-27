import {Component, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Store} from '@ngrx/store';
import {Subscription} from 'rxjs';

import {PurchaseModel} from '../../models/purchase.model';
import {BillModel} from '../../../bills/models/bill.model';
import {AppState} from '../../../common/redux/general.reducers';
import * as purchasesActions from '../../redux/purchases.actions';
import * as billActions from '../../../bills/redux/bills.actions';

@Component({
    selector: 'app-purchases-paid',
    templateUrl: './purchases-paid.component.html',
    styleUrls: ['./purchases-paid.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PurchasesPaidComponent implements OnInit, OnDestroy {

    @Input() purchase: PurchaseModel;
    _paidForm: FormGroup;
    _submitted = false;

    _bills: BillModel[];
    _loadingBill = false;

    private _subscription = new Subscription();

    constructor(public _activeModal: NgbActiveModal,
                private _store: Store<AppState>,
                private _actions$: Actions) {
        this.getAllBills();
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

    onBlur(event) {
        const val = event.target.value ? event.target.value.toString() : 0;
        this._paidForm.get('total_paid').setValue(parseFloat(val).toFixed(2));
    }

    onPaid(): void {
        this._submitted = true;
        if (this._paidForm.invalid) {
            return;
        }

        const purchaseUpdate = {
            'id': this.purchase.id,
            'total_paid': this._paidForm.get('total_paid').value,
            'bill_id': this._paidForm.get('bill').value
        };

        this._store.dispatch(purchasesActions.markPurchaseAsPaid({params: purchaseUpdate}));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._paidForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(billActions.getAllBillsComplete))
                .subscribe(response => {
                    this._bills = response.data.data;
                    this._loadingBill = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(purchasesActions.markPurchaseAsPaidComplete))
                .subscribe(response => {
                    this.onClose();
                })
        );
    }

    initializeForm(): void {
        this._paidForm = new FormGroup({
            'bill': new FormControl('', Validators.required),
            'total_paid': new FormControl('0.00', Validators.required)
        });
    }

    getAllBills() {
        this._loadingBill = true;
        this._store.dispatch(billActions.getAllBills());
    }
}
