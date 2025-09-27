import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxDatatableModule} from '@swimlane/ngx-datatable';
import {NgSelectModule} from '@ng-select/ng-select';
import {NgxMaskModule} from 'ngx-mask';

import {PaymentsRoutingModule} from './payments-routing.module';
import {PaymentsIndexComponent} from './components/payments-index/payments-index.component';
import {PaymentsNewComponent} from './components/payments-new/payments-new.component';
import {PaymentsUpdateComponent} from './components/payments-update/payments-update.component';
import {CoreCommonModule} from '../../../@core/common.module';
import {CoreSidebarModule} from '../../../@core/components';
import {DirectivesModule} from '../common/directives/directives.module';
import { SafeUrlPipe } from './pipes/safe-url';
import { PaymentsIndexAnnexComponent } from './components/payments-index-annex/payments-index-annex.component';
import { PaymentsNewAnnexComponent } from './components/payments-new-annex/payments-new-annex.component';
import { PaymentsUpdateAnnexComponent } from './components/payments-update-annex/payments-update-annex.component';
import { DateFormatPipe } from '../common/pipes/dateFormat/date-format.pipe';
import { PaymentsAnnexesComponent } from './components/payments-annexes/payments-annexes.component';

@NgModule({
    declarations: [
        PaymentsIndexComponent,
        PaymentsNewComponent,
        PaymentsUpdateComponent,
        PaymentsIndexAnnexComponent,
        PaymentsNewAnnexComponent,
        PaymentsUpdateAnnexComponent,
        PaymentsAnnexesComponent,
        SafeUrlPipe
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        PaymentsRoutingModule,
        NgSelectModule,
        DirectivesModule,
        NgxMaskModule.forRoot()
    ],
     providers: [DateFormatPipe],
    exports: [PaymentsIndexComponent, PaymentsIndexAnnexComponent] 
})
export class PaymentsModule {
}
