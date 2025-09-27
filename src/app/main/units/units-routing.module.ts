import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {CustomersEffects} from '../customers/redux/customers.effects';
import { UnitsIndexComponent } from './components/units-index/units-index.component';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { UnitsEffects } from './redux/units.effects';
import { unitsReducer } from './redux/units.reducers';
import { ProprietorsEffects } from '../proprietors/redux/proprietors.effects';
import { UnitsUpdateComponent } from './components/units-update/units-update.component';
import { UnitsNewComponent } from './components/units-new/units-new.component';
import { PropertiesEffects } from '../properties/redux/properties.effects';

const routes: Routes = [
    {
        path: 'index',
        component: UnitsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.units.read'}
    },
    {
        path: 'new',
        component: UnitsNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.units.create'}
    },
    {
        path: 'update',
        component: UnitsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'inventory.units.update'}
    },
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('unitsStore', unitsReducer),
        EffectsModule.forFeature([
            UnitsEffects,
            PropertiesEffects
        ])
    ],
    exports: [RouterModule]
})
export class UnitsRoutingModule {
}
