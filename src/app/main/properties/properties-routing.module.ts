import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {CustomersEffects} from '../customers/redux/customers.effects';
import { PropertiesNewComponent } from './components/properties-new/properties-new.component';
import { PropertiesIndexComponent } from './components/properties-index/properties-index.component';
import { PropertiesUpdateComponent } from './components/properties-update/properties-update.component';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { PropertiesEffects } from './redux/properties.effects';
import { PropertiesReducer } from './redux/properties.reducers';
import { ProprietorsEffects } from '../proprietors/redux/proprietors.effects';

const routes: Routes = [
    {
        path: 'index',
        component: PropertiesIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.properties.read'}
    },
    {
        path: 'new',
        component: PropertiesNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.properties.create'}
    },
    {
        path: 'update',
        component: PropertiesUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.properties.update'}
    },
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('propertiesStore', PropertiesReducer),
        EffectsModule.forFeature([
            PropertiesEffects,
            ProprietorsEffects
        ])
    ],
    exports: [RouterModule]
})
export class PropertiesRoutingModule {
}
