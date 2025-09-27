import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Subscription } from 'rxjs';
import * as annexesActions from '../../../company-annexes/redux/company-annexes.actions';
import { Store } from '@ngrx/store';
import { AppState } from 'app/main/common/redux/general.reducers';
import { Router } from '@angular/router';
import { AnnexModel } from 'app/main/company-annexes/models/company-annex.model';

@Component({
    selector: 'app-payments-annexes',
    templateUrl: './payments-annexes.component.html',
    styleUrls: ['./payments-annexes.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PaymentsAnnexesComponent implements OnInit, OnDestroy {

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>, private _router: Router) {
    }

    ngOnInit(): void {
        this.paymentCompany(new AnnexModel())
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    paymentCompany(row) {
        this._store.dispatch(annexesActions.saveAnnex({ params: row }));
    }

}
