import {Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';

import * as billsActions from '../../redux/bills.actions';
import {AppState} from '../../../common/redux/general.reducers';

@Component({
    selector: 'app-bills-new',
    templateUrl: './bills-new.component.html',
    styleUrls: ['./bills-new.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class BillsNewComponent implements OnInit, OnDestroy {

    _addNewBillForm: FormGroup;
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

    onCreate(): void {
        this._submitted = true;
        if (this._addNewBillForm.invalid) {
            return;
        }

        const bill = {
            'name_bank': this._addNewBillForm.get('bill_name_bank').value,
            'number': this._addNewBillForm.get('bill_number').value,
            'clabe': this._addNewBillForm.get('bill_clabe').value
        };

        this._store.dispatch(billsActions.addNewBill({params: bill}));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._addNewBillForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(billsActions.addNewBillComplete))
                .subscribe(response => {
                    this.onClose();
                })
        );
    }

    initializeForm(): void {
        this._addNewBillForm = new FormGroup({
            'bill_name_bank': new FormControl('', Validators.required),
            'bill_number': new FormControl('', Validators.required),
            'bill_clabe': new FormControl('', Validators.required)
        });
    }
}
