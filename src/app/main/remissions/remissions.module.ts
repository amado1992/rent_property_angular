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
import {RemissionsRoutingModule} from './remissions-routing.module';
import {DirectivesModule} from '../common/directives/directives.module';
import {DateFormatPipe} from '../common/pipes/dateFormat/date-format.pipe';
import {RemissionsNewComponent} from './components/remissions-new/remissions-new.component';
import {RemissionsIndexComponent} from './components/remissions-index/remissions-index.component';
import {RemissionsUpdateComponent} from './components/remissions-update/remissions-update.component';
import {RemissionProductItemComponent} from './components/remission-product-item/remission-product-item.component';

@NgModule({
    declarations: [
        RemissionsIndexComponent,
        RemissionsNewComponent,
        RemissionsUpdateComponent,
        RemissionProductItemComponent
    ],
    imports: [
        CommonModule,
        CoreCommonModule,
        CoreSidebarModule,
        NgbModule,
        NgxDatatableModule,
        TranslateModule,
        RemissionsRoutingModule,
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
export class RemissionsModule {
}
