import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbDateParserFormatter, NgbDatepickerI18n, NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxDatatableModule} from '@swimlane/ngx-datatable';
import {NgSelectModule} from '@ng-select/ng-select';
import {NgxMaskModule} from 'ngx-mask';

import {ExpensesRoutingModule} from './expenses-routing.module';
import {ExpensesIndexComponent} from './components/expenses-index/expenses-index.component';
import {ExpensesNewComponent} from './components/expenses-new/expenses-new.component';
import {ExpensesUpdateComponent} from './components/expenses-update/expenses-update.component';
import {CoreCommonModule} from '../../../@core/common.module';
import {CoreSidebarModule} from '../../../@core/components';
import {DirectivesModule} from '../common/directives/directives.module';
import { SafeUrlPipe } from './pipes/safe-url';
import { DateFormatPipe } from '../common/pipes/dateFormat/date-format.pipe';
import { CustomerDatePickerI18n, I18n } from '../consignment-notes/services/customer-date-picker-i18n';
import { CustomDateParserFormatter } from '../consignment-notes/services/custom-date-parser-formatter';

@NgModule({
    declarations: [
        ExpensesIndexComponent,
        ExpensesNewComponent,
        ExpensesUpdateComponent,
        SafeUrlPipe
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        ExpensesRoutingModule,
        NgSelectModule,
        DirectivesModule,
        NgxMaskModule.forRoot()
    ],
    exports: [ExpensesIndexComponent],
    providers: [
            DateFormatPipe,
            {provide: NgbDateParserFormatter, useClass: CustomDateParserFormatter},
            I18n,
            {provide: NgbDatepickerI18n, useClass: CustomerDatePickerI18n}
        ] 
})
export class ExpensesModule {
}
