import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {QuotationsEffects} from './redux/quotations.effects';
import {quotationsReducer} from './redux/quotations.reducers';
import {PermissionGuard} from '../common/guards/permission.guard';
import {ProductsEffects} from '../products/redux/products.effects';
import {CatalogsEffects} from '../catalogs/redux/catalogs.effects';
//import {InvoicesEffects} from '../invoices/redux/invoices.effects';
import {ProvidersEffects} from '../providers/redux/providers.effects';
import {CustomersEffects} from '../customers/redux/customers.effects';
import {QuotationsNewComponent} from './components/quotations-new/quotations-new.component';
import {QuotationsIndexComponent} from './components/quotations-index/quotations-index.component';
import {QuotationsUpdateComponent} from './components/quotations-update/quotations-update.component';

const routes: Routes = [
    {
        path: 'index',
        component: QuotationsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'quotation.quotations.read'}
    },
    {
        path: 'new',
        component: QuotationsNewComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'quotation.quotations.create'}
    },
    {
        path: 'update',
        component: QuotationsUpdateComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'quotation.quotations.update'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('quotations', quotationsReducer),
        EffectsModule.forFeature([
            QuotationsEffects,
            CustomersEffects,
            ProductsEffects,
            CatalogsEffects,
            ProvidersEffects,
            //InvoicesEffects
        ])
    ],
    exports: [RouterModule]
})
export class QuotationsRoutingModule {
}
