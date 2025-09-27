import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {paymentsReducer} from './redux/payments.reducer';
import {PaymentsEffects} from './redux/payments.effects';
import {PermissionGuard} from '../common/guards/permission.guard';
import {CatalogsEffects} from '../catalogs/redux/catalogs.effects';
import {PaymentsIndexComponent} from './components/payments-index/payments-index.component';
import { ContractsEffects } from '../contracts/redux/contracts.effects';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { PaymentsIndexAnnexComponent } from './components/payments-index-annex/payments-index-annex.component';
import { ExpensesEffects } from '../expenses/redux/expenses.effects';
import { PaymentsAnnexesComponent } from './components/payments-annexes/payments-annexes.component';
import { AnnexesEffects } from '../company-annexes/redux/company-annexes.effects';

const routes: Routes = [
    {
        path: 'index',
        component: PaymentsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'payment.payments.read'}
    },
    {
        path: 'index-annex',
        component: PaymentsIndexAnnexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'payment.payments.read'}
    },
    {
        path: 'payments-annexes',
        component: PaymentsAnnexesComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'payment.payments.read'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('payments', paymentsReducer),
        EffectsModule.forFeature([
            ContractsEffects,
            BranchOfficesEffects,
            PaymentsEffects,
            CatalogsEffects,
            ExpensesEffects,
            AnnexesEffects
        ])
    ],
    exports: [RouterModule]
})
export class PaymentsRoutingModule {
}
