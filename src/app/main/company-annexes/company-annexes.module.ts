import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxMaskModule } from 'ngx-mask';
import { CoreCommonModule } from '../../../@core/common.module';
import { CoreSidebarModule } from '../../../@core/components';
import { DirectivesModule } from '../common/directives/directives.module';
import { SafeUrlPipe } from './pipes/safe-url';
import { AnnexesRoutingModule } from './company-annexes-routing.module';
import { CompanyAnnexesIndexComponent } from './components/company-annexes-index/company-annexes-index.component';
import { CompanyAnnexesNewComponent } from './components/company-annexes-new/company-annexes-new.component';
import { CompanyAnnexesUpdateComponent } from './components/company-annexes-update/company-annexes-update.component';
import { DateFormatPipe } from '../common/pipes/dateFormat/date-format.pipe';
import { PaymentsModule } from '../payments/payments.module';

@NgModule({
    declarations: [
        CompanyAnnexesIndexComponent,
        CompanyAnnexesNewComponent,
        CompanyAnnexesUpdateComponent,
        SafeUrlPipe
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        AnnexesRoutingModule,
        NgSelectModule,
        DirectivesModule,
        NgxMaskModule.forRoot(),
        PaymentsModule,
    ],
    providers: [DateFormatPipe],
    exports: [CompanyAnnexesIndexComponent]
})
export class AnnexesModule {
}
