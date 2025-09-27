import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxDatatableModule} from '@swimlane/ngx-datatable';
import {TranslateModule} from '@ngx-translate/core';
import {NgSelectModule} from '@ng-select/ng-select';
import {NgxMaskModule} from 'ngx-mask';

import {PipesModule} from '../common/pipes/pipes.module';
import {CoreSidebarModule} from '../../../@core/components';
import {CoreCommonModule} from '../../../@core/common.module';
import {PurchasesRoutingModule} from './purchases-routing.module';
import {DirectivesModule} from '../common/directives/directives.module';
import {DateFormatPipe} from '../common/pipes/dateFormat/date-format.pipe';
import {PurchasesNewComponent} from './components/purchases-new/purchases-new.component';
import {PurchasesIndexComponent} from './components/purchases-index/purchases-index.component';
import {PurchasesUpdateComponent} from './components/purchases-update/purchases-update.component';
import {ReceptionsIndexComponent} from './components/receptions-index/receptions-index.component';
import {ReceptionsUpdateComponent} from './components/receptions-update/receptions-update.component';
import {PurchaseProductItemComponent} from './components/purchase-product-item/purchase-product-item.component';
import {ReceptionProductItemComponent} from './components/reception-product-item/reception-product-item.component';
import { PurchasesPaidComponent } from './components/purchases-paid/purchases-paid.component';

@NgModule({
    declarations: [
        PurchasesIndexComponent,
        PurchasesNewComponent,
        PurchasesUpdateComponent,
        PurchaseProductItemComponent,
        ReceptionsIndexComponent,
        ReceptionsUpdateComponent,
        ReceptionProductItemComponent,
        PurchasesPaidComponent
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        TranslateModule,
        PurchasesRoutingModule,
        NgSelectModule,
        DirectivesModule,
        PipesModule,
        NgxMaskModule.forRoot()
    ],
    providers: [
        DateFormatPipe
    ]
})
export class PurchasesModule {
}
