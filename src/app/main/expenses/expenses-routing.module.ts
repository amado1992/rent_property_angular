import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {expensesReducer} from './redux/expenses.reducer';
import {ExpensesEffects} from './redux/expenses.effects';
import {PermissionGuard} from '../common/guards/permission.guard';
import {CatalogsEffects} from '../catalogs/redux/catalogs.effects';
import {ExpensesIndexComponent} from './components/expenses-index/expenses-index.component';
import { ContractsEffects } from '../contracts/redux/contracts.effects';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { ProductsEffects } from '../products/redux/products.effects';
import { ProvidersEffects } from '../providers/redux/providers.effects';

const routes: Routes = [
    {
        path: 'index',
        component: ExpensesIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'expense.expenses.read'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('expenses', expensesReducer),
        EffectsModule.forFeature([
            ContractsEffects,
            BranchOfficesEffects,
            ExpensesEffects,
            ProductsEffects,
            ProvidersEffects
        ])
    ],
    exports: [RouterModule]
})
export class ExpensesRoutingModule {
}
