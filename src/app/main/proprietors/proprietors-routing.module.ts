import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {CustomersEffects} from '../customers/redux/customers.effects';
import { ProprietorsNewComponent } from './components/proprietors-new/proprietors-new.component';
import { ProprietorsIndexComponent } from './components/proprietors-index/proprietors-index.component';
import { ProprietorsUpdateComponent } from './components/proprietors-update/proprietors-update.component';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { ProprietorsReducer } from './redux/proprietors.reducers';
import { ProprietorsEffects } from './redux/proprietors.effects';

const routes: Routes = [
    {
        path: 'index',
        component: ProprietorsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.proprietors.read'}
    },
    {
        path: 'new',
        component: ProprietorsNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.proprietors.create'}
    },
    {
        path: 'update',
        component: ProprietorsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.proprietors.update'}
    },
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('proprietorsStore', ProprietorsReducer),
        EffectsModule.forFeature([
            ProprietorsEffects,
            CustomersEffects,
            ProductsEffects,
            BranchOfficesEffects
        ])
    ],
    exports: [RouterModule]
})
export class ProprietorsRoutingModule {
}
