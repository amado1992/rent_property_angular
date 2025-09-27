import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbDateParserFormatter, NgbDatepickerI18n, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { TranslateModule } from '@ngx-translate/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FileUploadModule } from 'ng2-file-upload';
import { NgxMaskModule } from 'ngx-mask';

import { PipesModule } from '../common/pipes/pipes.module';
import { CoreSidebarModule } from '../../../@core/components';
import { CoreCommonModule } from '../../../@core/common.module';
import { DirectivesModule } from '../common/directives/directives.module';
import { DateFormatPipe } from '../common/pipes/dateFormat/date-format.pipe';
import { CustomDateParserFormatter } from '../consignment-notes/services/custom-date-parser-formatter';
import { CustomerDatePickerI18n, I18n } from '../consignment-notes/services/customer-date-picker-i18n';
import { ContractsIndexComponent } from './components/contracts-index/contracts-index.component';
import { ContractsNewComponent } from './components/contracts-new/contracts-new.component';
import { ContractsUpdateComponent } from './components/contracts-update/contracts-update.component';
import { ContractsRoutingModule } from './contracts-routing.module';
import { NgChartsModule } from 'ng2-charts';
import { ServicesProductsComponent } from './components/services-products/services-products.component';
import { PaymentsModule } from '../payments/payments.module';
import { ExpensesModule } from '../expenses/expenses.module';
import { SafeUrlPipesModule } from 'app/shared/safe-url.module';

@NgModule({
    declarations: [
        ContractsIndexComponent,
        ContractsNewComponent,
        ContractsUpdateComponent,
        ServicesProductsComponent
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        TranslateModule,
        ContractsRoutingModule,
        NgSelectModule,
        FileUploadModule,
        DirectivesModule,
        PipesModule,
        NgxMaskModule.forRoot(),
        NgChartsModule,
        PaymentsModule,
        ExpensesModule,
        SafeUrlPipesModule
    ],
    providers: [
        DateFormatPipe,
        { provide: NgbDateParserFormatter, useClass: CustomDateParserFormatter },
        I18n,
        { provide: NgbDatepickerI18n, useClass: CustomerDatePickerI18n }
    ]
})
export class ContractsModule {
}
