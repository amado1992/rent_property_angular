import {Component, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';

import {BillModel} from '../../models/bill.model';
import * as billsActions from '../../redux/bills.actions';
import {AppState} from '../../../common/redux/general.reducers';

@Component({
    selector: 'app-bills-update',
    templateUrl: './bills-update.component.html',
    styleUrls: ['./bills-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class BillsUpdateComponent implements OnInit, OnDestroy {

    @Input() bill: BillModel;
    _updateBillForm: FormGroup;
    _submitted = false;

    private _subscription = new Subscription();

    constructor(public _activeModal: NgbActiveModal,
                private _store: Store<AppState>,
                private _actions$: Actions) {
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

    onUpdate(): void {
        this._submitted = true;
        if (this._updateBillForm.invalid) {
            return;
        }

        const billUpdate = {
            'id': this._updateBillForm.get('id').value,
            'name_bank': this._updateBillForm.get('bill_name_bank').value,
            'number': this._updateBillForm.get('bill_number').value,
            'clabe': this._updateBillForm.get('bill_clabe').value
        };

        this._store.dispatch(billsActions.updateBill({params: billUpdate}));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._updateBillForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(billsActions.updateBillComplete))
                .subscribe(response => {
                    this.onClose();
                })
        );
    }

    initializeForm(): void {
        this._updateBillForm = new FormGroup({
            'id': new FormControl(this.bill.id, Validators.required),
            'bill_name_bank': new FormControl(this.bill.name_bank, Validators.required),
            'bill_number': new FormControl(this.bill.number, Validators.required),
            'bill_clabe': new FormControl(this.bill.clabe, Validators.required)
        });
    }
}
