import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {CustomersEffects} from '../customers/redux/customers.effects';
import { ContractsNewComponent } from './components/contracts-new/contracts-new.component';
import { ContractsIndexComponent } from './components/contracts-index/contracts-index.component';
import { ContractsUpdateComponent } from './components/contracts-update/contracts-update.component';
import { ContractsEffects } from './redux/contracts.effects';
import { contractsReducer } from './redux/contracts.reducers';
import { ProprietorsEffects } from '../proprietors/redux/proprietors.effects';
import { PropertiesEffects } from '../properties/redux/properties.effects';
import { CatalogsEffects } from '../catalogs/redux/catalogs.effects';
import { PaymentsEffects } from '../payments/redux/payments.effects';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';

const routes: Routes = [
    {
        path: 'index',
        component: ContractsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'contract.contracts.read'}
    },
    {
        path: 'new',
        component: ContractsNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'contract.contracts.create'}
    },
    {
        path: 'update',
        component: ContractsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'contract.contracts.update'}
    },
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('contractsStore', contractsReducer),
        EffectsModule.forFeature([
            ContractsEffects,
            PropertiesEffects,
            CustomersEffects,
            ProductsEffects,
            CatalogsEffects,
            PaymentsEffects,
            BranchOfficesEffects
        ])
    ],
    exports: [RouterModule]
})
export class ContractsRoutingModule {
}
