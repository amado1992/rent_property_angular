import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {BillsEffects} from './redux/bills.effects';
import {EffectsModule} from '@ngrx/effects';

import {BillsIndexComponent} from './components/bills-index/bills-index.component';
import {PermissionGuard} from '../common/guards/permission.guard';
import {StoreModule} from '@ngrx/store';
import {billsReducer} from './redux/bills.reducers';

const routes: Routes = [
    {
        path: 'index',
        component: BillsIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'common.bills.read'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('bills', billsReducer),
        EffectsModule.forFeature([BillsEffects])
    ],
    exports: [RouterModule]
})
export class BillsRoutingModule {
}
