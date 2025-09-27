import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {StoreModule} from '@ngrx/store';
import {EffectsModule} from '@ngrx/effects';

import {remissionsReducer} from './redux/remissions.reducers';
import {RemissionsEffects} from './redux/remissions.effects';
import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {QuotationsEffects} from '../quotations/redux/quotations.effects';
import {RemissionsIndexComponent} from './components/remissions-index/remissions-index.component';
import {RemissionsNewComponent} from './components/remissions-new/remissions-new.component';
import {RemissionsUpdateComponent} from './components/remissions-update/remissions-update.component';

const routes: Routes = [
    {
        path: 'index',
        component: RemissionsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'remission.remissions.read'}
    },
    {
        path: 'new',
        component: RemissionsNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'remission.remissions.create'}
    },
    {
        path: 'update',
        component: RemissionsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'remission.remissions.update'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('remissions', remissionsReducer),
        EffectsModule.forFeature([
            RemissionsEffects,
            QuotationsEffects,
            ProductsEffects
        ])
    ],
    exports: [RouterModule]
})
export class RemissionsRoutingModule {
}
