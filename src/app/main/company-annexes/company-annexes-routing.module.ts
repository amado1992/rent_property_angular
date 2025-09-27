import {RouterModule, Routes} from '@angular/router';
import {EffectsModule} from '@ngrx/effects';
import {StoreModule} from '@ngrx/store';
import {NgModule} from '@angular/core';

import {annexesReducer} from './redux/company-annexes.reducer';
import {PermissionGuard} from '../common/guards/permission.guard';
import {CatalogsEffects} from '../catalogs/redux/catalogs.effects';
import { ContractsEffects } from '../contracts/redux/contracts.effects';
import { BranchOfficesEffects } from '../branch-offices/redux/branch-offices.effects';
import { AnnexesEffects } from './redux/company-annexes.effects';
import { CompanyAnnexesIndexComponent } from './components/company-annexes-index/company-annexes-index.component';
import { PaymentsEffects } from '../payments/redux/payments.effects';
import { ProvidersEffects } from '../providers/redux/providers.effects';

const routes: Routes = [
    {
        path: 'index',
        component: CompanyAnnexesIndexComponent,
        canActivate: [PermissionGuard],
        data: {permission: 'contract.contracts.read'}
    }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes),
        StoreModule.forFeature('annexes', annexesReducer),
        EffectsModule.forFeature([
            ContractsEffects,
            BranchOfficesEffects,
            AnnexesEffects,
            CatalogsEffects,
            PaymentsEffects,
            ProvidersEffects
        ])
    ],
    exports: [RouterModule]
})
export class AnnexesRoutingModule {
}
