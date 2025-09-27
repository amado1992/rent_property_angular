import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxDatatableModule} from '@swimlane/ngx-datatable';
import {TranslateModule} from '@ngx-translate/core';
import {NgSelectModule} from '@ng-select/ng-select';
import {FileUploadModule} from 'ng2-file-upload';
import {NgxMaskModule} from 'ngx-mask';

import {PipesModule} from '../common/pipes/pipes.module';
import {CoreSidebarModule} from '../../../@core/components';
import {CoreCommonModule} from '../../../@core/common.module';
import {QuotationsRoutingModule} from './quotations.routing.module';
import {DirectivesModule} from '../common/directives/directives.module';
import {DateFormatPipe} from '../common/pipes/dateFormat/date-format.pipe';
import {QuotationsNewComponent} from './components/quotations-new/quotations-new.component';
import {QuotationsIndexComponent} from './components/quotations-index/quotations-index.component';
import {QuotationsUpdateComponent} from './components/quotations-update/quotations-update.component';
import {QuotationProductItemComponent} from './components/quotation-product-item/quotation-product-item.component';

@NgModule({
    declarations: [
        QuotationsIndexComponent,
        QuotationsNewComponent,
        QuotationsUpdateComponent,
        QuotationProductItemComponent
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        TranslateModule,
        QuotationsRoutingModule,
        NgSelectModule,
        FileUploadModule,
        DirectivesModule,
        PipesModule,
        NgxMaskModule.forRoot()
    ],
    providers: [
        DateFormatPipe
    ]
})
export class QuotationsModule {
}
