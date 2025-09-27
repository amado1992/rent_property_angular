import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent, ColumnMode, id } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import { AppState } from '../../../common/redux/general.reducers';
import * as unitsActions from '../../redux/units.actions';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import * as generalActions from 'app/main/common/redux/general.actions';
import { ProductModel } from 'app/main/products/models/product.model';
import * as productsActions from '../../../products/redux/products.actions';
import * as propertiesActions from '../../../properties/redux/properties.actions';
import { ProprietaryModel } from 'app/main/proprietors/models/proprietary.model';
import { UnitModel } from '../../models/unit.model';
import { PropertyModel } from 'app/main/properties/models/property.model';

@Component({
    selector: 'app-units-new',
    templateUrl: './units-new.component.html',
    styleUrls: ['./units-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class UnitsNewComponent implements OnInit, OnDestroy {

    _addNewUnitForm: FormGroup;
    _submitted = false;

    public units: any[] = [];

    private _subscription = new Subscription();

    unit: UnitModel;

    _area: number = 52;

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
        private _modalService: NgbModal) {

        this.getAllPropertiesBySearch = debounce(this.getAllPropertiesBySearch, 500);
        this.getAllTypesUnitBySearch = debounce(this.getAllTypesUnitBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllPropertiesBySearch("");
        this.getAllTypesUnitBySearch("");

        this.listeningActions();
        this.initializeForm();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate() {
        this._submitted = true;
        if (this._addNewUnitForm.invalid) {
            return;
        }
        this.updateDto();
        this._store.dispatch(unitsActions.addNewUnit({ params: this.unit }));
    }

    onClose() {
        this._router.navigate(['/units/index']).then();
    }

    get controls() {
        return this._addNewUnitForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._actions$
                .pipe(ofType(unitsActions.addNewUnitComplete))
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
        this.unit = new UnitModel();
        this._addNewUnitForm = new FormGroup({
            'name': new FormControl('', Validators.required),
            'address': new FormControl('', Validators.required),
            'types_units_id': new FormControl('', Validators.required),
            'properties_id': new FormControl('', Validators.required),
            'description': new FormControl(''),
            'area': new FormControl('')
        });

        this.updateForm();
    }

    onSaveFile(event) {
        if (!event.target.files[0]) {
            return;
        }
        const inpF = event.target as HTMLInputElement;

        if ((inpF.files[0] as any)) {
            const input = event.target;
            const file = input.files[0];
            const fileName = (inpF.files[0] as any).name;

            const sizeByte = file.size * 1;
            const result = sizeByte / 1024;
            const sizeKiloByte = parseInt(result + '', 10);

            if (sizeKiloByte > 1024) {
                Swal.fire(this._messageService.BuildError('El tamaño supera el máximo requerido que es de 1MB', 'Oops...')).then(() => {
                });
                return;
            }

            const params = {
                model: 'unit',
                file: file,
                filename: fileName
            };
            this._store.dispatch(generalActions.fileUpload({ params: params }));
        }
    }

    onSaveFileMultiple(event) {

        if (event.target.files.length == 0) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const files = input.files;

        if (files && files.length > 2) {
            Swal.fire(this._messageService.BuildError('Solo puedes subir un máximo de dos archivos', 'Oops...')).then(() => {
            });
            input.value = "";
            return;
        }

        const data = new FormData();
        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            const fileName = file.name;

            const sizeByte = file.size * 1;
            const result = sizeByte / 1024;
            const sizeKiloByte = parseInt(result + '', 10);

            if (sizeKiloByte > 1024) {
                Swal.fire(this._messageService.BuildError('El tamaño supera el máximo requerido que es de 1MB', 'Oops...')).then(() => {
                });
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'unit');
        data.append("folio", '0');
        data.append('_method', 'POST')

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    updateDto() {
        this.unit = new UnitModel();
        this.unit = Object.assign(this.unit, this._addNewUnitForm.value);
    }

    updateForm() {
        this._addNewUnitForm.patchValue({
            name: this.unit.name,
            address: this.unit.address,
            description: this.unit.description,
            types_units_id: this.unit.types_units_id,
            properties_id: this.unit.properties_id,
            area: this.unit.area
        });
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
