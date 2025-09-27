import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import * as unitsActions from '../../redux/units.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { MessageService } from '../../../common/services/message.service';
import { UnitModel } from '../../models/unit.model';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';;
import * as propertiesActions from '../../../properties/redux/properties.actions';
import { ProprietaryModel } from 'app/main/proprietors/models/proprietary.model';
import { PropertyModel } from 'app/main/properties/models/property.model';

@Component({
    selector: 'app-units-update',
    templateUrl: './units-update.component.html',
    styleUrls: ['./units-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class UnitsUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    unit: UnitModel;
    _updateUnitForm: FormGroup;
    _submitted = false;

    public units: any[] = [];

    private _subscription = new Subscription();

    _area = 52;

    _loadingProperty = false;
    properties: ProprietaryModel[];
    _property: PropertyModel;

    _loadingTypesUnit = false;
    typesUnit: any[];
    _typeUnit: any;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal,
        private _dateFormatPipe: DateFormatPipe) {

        this.unit = new UnitModel();
        this.getAllPropertiesBySearch = debounce(this.getAllPropertiesBySearch, 500);
        this.getAllTypesUnitBySearch = debounce(this.getAllTypesUnitBySearch, 500);
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {

            if (this.unit.property) {
                this.properties = [this.unit.property];
                this._updateUnitForm.get('properties_id').setValue(this.unit.property.id);
            }

            if (this.unit.typeUnit) {
                this.typesUnit = [this.unit.typeUnit];
                this._updateUnitForm.get('types_units_id').setValue(this.unit.typeUnit.id);
            }


        }, 1000);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate() {
        this._submitted = true;

        if (this._updateUnitForm.invalid) {
            return;
        }
        let id = this.unit.id;

        this.unit = new UnitModel();
        this.unit.id = id;
        this.unit.name = this._updateUnitForm.get('name').value;
        this.unit.address = this._updateUnitForm.get('address').value;
        this.unit.description = this._updateUnitForm.get('description').value;
        this.unit.area = this._updateUnitForm.get('area').value;
        this.unit.types_units_id = this._updateUnitForm.get('types_units_id').value;
        this.unit.properties_id = this._updateUnitForm.get('properties_id').value;


        this._store.dispatch(unitsActions.updateUnit({ params: this.unit }));
    }

    onClose() {
        this._router.navigate(['/units/index']).then();
    }

    get controls() {
        return this._updateUnitForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this.unit = state.unitsStore.unit;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(unitsActions.updateUnitComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });
                    setTimeout(() => {
                        this._router.navigate(['/units/index']).then();
                    }, 300);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(propertiesActions.getAllPropertiesBySearchComplete))
                .subscribe(response => {
                    this.properties = response.data.data;
                    this._loadingProperty = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(unitsActions.getAllTypesUnitBySearchComplete))
                .subscribe(response => {
                    this.typesUnit = response.data.data.data;
                    this._loadingTypesUnit = false;
                })
        );
    }

    initializeForm(): void {
        this._updateUnitForm = new FormGroup({
            'name': new FormControl(this.unit.name, Validators.required),
            'address': new FormControl(this.unit.address, Validators.required),
            'description': new FormControl(this.unit.description),
            'area': new FormControl(this.unit.area),
            'types_units_id': new FormControl(this.unit.types_units_id, Validators.required),
            'properties_id': new FormControl(this.unit.properties_id, Validators.required),

        });
    }

    updateDto() {
        this.unit = Object.assign(this.unit, this._updateUnitForm.value);
    }

    getAllPropertiesBySearch(event) {
        this._loadingProperty = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(propertiesActions.getAllPropertiesBySearch({ params: params }));
    }


    getAllTypesUnitBySearch(event) {
        this._loadingTypesUnit = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(unitsActions.getAllTypesUnitBySearch({ params: params }));
    }
}
