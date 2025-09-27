import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {StoreModule} from '@ngrx/store';
import {EffectsModule} from '@ngrx/effects';

import {UsersEffects} from '../users/redux/users.effects';
import {PurchasesEffects} from './redux/purchases.effects';
import {purchasesReducer} from './redux/purchases.reducers';
import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {ProvidersEffects} from '../providers/redux/providers.effects';
import {PurchasesNewComponent} from './components/purchases-new/purchases-new.component';
import {PurchasesIndexComponent} from './components/purchases-index/purchases-index.component';
import {PurchasesUpdateComponent} from './components/purchases-update/purchases-update.component';
import {ReceptionsIndexComponent} from './components/receptions-index/receptions-index.component';
import {ReceptionsUpdateComponent} from './components/receptions-update/receptions-update.component';
import {CatalogsEffects} from '../catalogs/redux/catalogs.effects';
import {BillsEffects} from '../bills/redux/bills.effects';

const routes: Routes = [
    {
        path: 'index',
        component: PurchasesIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'purchase.purchases.read'}
    },
    {
        path: 'new',
        component: PurchasesNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'purchase.purchases.create'}
    },
    {
        path: 'update',
        component: PurchasesUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'purchase.purchases.update'}
    },
    {
        path: 'receptions/index',
        component: ReceptionsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'purchase.receptions.read'}
    },
    {
        path: 'receptions/update',
        component: ReceptionsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'purchase.receptions.update'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('purchases', purchasesReducer),
        EffectsModule.forFeature([
            PurchasesEffects,
            UsersEffects,
            ProvidersEffects,
            CatalogsEffects,
            ProductsEffects,
            BillsEffects
        ])
    ],
    exports: [RouterModule]
})
export class PurchasesRoutingModule {

}
