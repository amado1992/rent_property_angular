import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {NgxDatatableModule} from '@swimlane/ngx-datatable';
import {NgSelectModule} from '@ng-select/ng-select';
import {NgxMaskModule} from 'ngx-mask';

import {BillsRoutingModule} from './bills-routing.module';
import {BillsIndexComponent} from './components/bills-index/bills-index.component';
import {BillsUpdateComponent} from './components/bills-update/bills-update.component';
import {BillsNewComponent} from './components/bills-new/bills-new.component';
import {CoreCommonModule} from '../../../@core/common.module';
import {CoreSidebarModule} from '../../../@core/components';
import {DirectivesModule} from '../common/directives/directives.module';

@NgModule({
    declarations: [
        BillsIndexComponent,
        BillsUpdateComponent,
        BillsNewComponent
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        BillsRoutingModule,
        NgSelectModule,
        DirectivesModule,
        NgxMaskModule.forRoot()
    ]
})
export class BillsModule {
}
