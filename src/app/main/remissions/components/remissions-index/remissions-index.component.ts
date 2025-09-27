import {Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation} from '@angular/core';
import {DatatableComponent, ColumnMode, SortType} from '@swimlane/ngx-datatable';
import {FormControl, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {Actions, ofType} from '@ngrx/effects';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import {debounce} from 'lodash';
import Swal from 'sweetalert2';

import {RemissionModel} from '../../models/remission.model';
import {PageModel} from '../../../common/models/page.model';
import {AppState} from '../../../common/redux/general.reducers';
import * as remissionsActions from '../../redux/remissions.actions';
import {Filter, FilterModel} from '../../../common/models/filter.model';
import {MessageService} from '../../../common/services/message.service';
import {PermissionService} from '../../../common/services/permission.service';

@Component({
    selector: 'app-remissions-index',
    templateUrl: './remissions-index.component.html',
    styleUrls: ['./remissions-index.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class RemissionsIndexComponent implements OnInit, OnDestroy {

    public rows = [];
    public selectedOption = 10;
    public ColumnMode = ColumnMode;
    public SortType = SortType;

    _collapseStatus = true;

    _filterForm: FormGroup;
    _filterSearch: FormGroup;
    _pageModel: PageModel;
    _filterModel: FilterModel;
    _searchFilter: boolean;

    _permissions = {
        'read': 'remission.remissions.read',
        'create': 'remission.remissions.create',
        'update': 'remission.remissions.update',
        'destroy': 'remission.remissions.destroy'
    };

    _permissions_values = {
        read: true,
        create: true,
        update: true,
        destroy: true
    };

    private _subscription = new Subscription();

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _messageService: MessageService,
                private _router: Router,
                private _permissionService: PermissionService) {
        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._permissions_values = this._permissionService.checkPermissionValues(this._permissions);
        this.onSearchFilter = debounce(this.onSearchFilter, 500);
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeFilter();
        this.filterAll();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onPageCallback(pageInfo: { count?: number, pageSize?: number, limit?: number, offset?: number }): void {
        this._pageModel.offset = pageInfo.offset;
        this.filterAll();
    }

    onSortCallback(sortInfo: { sorts: { dir: string, prop: string }[], column: {}, prevValue: string, newValue: string }): void {
        this._pageModel.orderDir = sortInfo.sorts[0].dir;
        this._pageModel.orderBy = sortInfo.sorts[0].prop;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onChangeLimit(event): void {
        this._pageModel.limit = event;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onCollapse() {
        this._collapseStatus = !this._collapseStatus;
    }

    onFilterAll(): void {
        this._filterSearch.reset();
        this._searchFilter = false;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onClean(): void {
        this._pageModel = new PageModel();
        this._pageModel.orderDir = 'desc';
        this._filterModel = {
            search: {},
            filters: []
        };
        this._filterForm.reset();
        this._filterSearch.reset();
        this.filterAll();
    }

    onSearchFilter(): void {
        this._filterForm.reset();
        this._searchFilter = true;
        this._pageModel.offset = 0;
        this.filterAll();
    }

    onUpdateRemission(event, remission: RemissionModel) {
        this._store.dispatch(remissionsActions.saveRemission({params: remission}));
        this._router.navigate(['/remissions/update']).then();
    }

    onDestroy(remission: RemissionModel) {
        Swal.fire(this._messageService.BuildQuestion('¿Estás seguro de eliminar esta remisión?', 'Eliminar Remisión')).then(
            (result) => {
                if (result.value) {
                    const params = {
                        id: remission.id
                    };
                    this._store.dispatch(remissionsActions.destroyRemission({params: params}));
                }
            }
        );
    }

    onGetFile(remission: RemissionModel) {
        const params = {
            id: remission.id
        };
        this._store.dispatch(remissionsActions.getRemissionFile({params: params}));
    }

    listeningActions(): void {
        this._subscription.add(
            this._store.subscribe(state => {
                    this.rows = state.remissions.remissions.value;
                    this._pageModel.count = state.remissions.remissions.total;
                }
            )
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(remissionsActions.destroyRemissionComplete))
                .subscribe(response => {
                    this.filterAll();
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(remissionsActions.getRemissionFileComplete))
                .subscribe(response => {
                    window.open(response.data.data);
                })
        );
    }

    initializeFilter(): void {
        this._filterForm = new FormGroup({
            'number': new FormControl()
        });
        this._filterSearch = new FormGroup({
            'search': new FormControl()
        });
    }

    filterAll(): void {
        this._filterModel = {
            search: {
                paginate: this._pageModel.limit,
                orderBy: this._pageModel.orderBy,
                direction: this._pageModel.orderDir
            },
            filters: this.getFilter()
        };
        if (this._pageModel.offset > 0) {
            this._filterModel.search.page = this._pageModel.offset + 1;
        }

        this._store.dispatch(remissionsActions.filterAllRemissions({filter: this._filterModel}));
    }

    getFilter(): Filter[] {
        const filters = [];
        if (this._filterForm && !this._searchFilter) {
            for (const [key, value] of Object.entries(this._filterForm.value)) {
                if (value && value !== '') {
                    switch (key) {
                        case 'number': {
                            filters.push({attribute: key, operator: 'like', value: value});
                            break;
                        }
                    }
                }
            }
        } else {
            if (this._filterSearch.value.search && this._filterSearch.value.search !== '') {
                filters.push({attribute: 'search', operator: 'like', value: this._filterSearch.value.search});
            }
        }
        return filters;
    }
}
