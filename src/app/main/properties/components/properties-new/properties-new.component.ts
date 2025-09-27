import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import { AppState } from '../../../common/redux/general.reducers';
import * as PropertiesActions from '../../redux/properties.actions';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import { PropertyModel } from '../../models/property.model';
import { ProductModel } from 'app/main/products/models/product.model';
import * as proprietorsActions from '../../../proprietors/redux/proprietors.actions';
import { ProprietaryModel } from 'app/main/proprietors/models/proprietary.model';
import * as generalActions from 'app/main/common/redux/general.actions';
import { HttpEventType } from '@angular/common/http';
import { PostalCodeModel } from 'app/main/common/models/postal-code.model';
import { CologneModel } from 'app/main/common/models/cologne.model';
import { LocationModel } from 'app/main/common/models/location.model';
import { MunicipalityModel } from 'app/main/common/models/municipality.model';
import { StateCountryModel } from 'app/main/common/models/state-country.model';
import { CountryModel } from 'app/main/common/models/country.model';
import { AngularEditorConfig } from '@josipv/angular-editor-k2';
import { FileModel } from 'app/main/common/models/file.model';

@Component({
    selector: 'app-properties-new',
    templateUrl: './properties-new.component.html',
    styleUrls: ['./properties-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class PropertiesNewComponent implements OnInit, OnDestroy {

    _addNewPropertyForm: FormGroup;
    _submitted = false;

    _use_cfdis: UseCFDIModel[];

    public properties: any[] = [];

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    private _subscription = new Subscription();

    property: PropertyModel;

    _area: number = 52;
    productIds: number[] = [];

    _products: ProductModel[];
    _loadingProduct: boolean;

    _loadingProprietary = false;
    proprietors: ProprietaryModel[];
    _proprietary: ProprietaryModel;

    _loadingTypesProperty = false;
    typesProperty: any[];
    _typeProperty: any;

    maintenancePrice =
        [{ id: 'INCLUDING', name: 'Incluido' },
        { id: 'NOT_INCLUDED', name: 'No incluido' },
        ];

    yesOrNot =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    image: string = '';
    files: any[] = [];
    urls: FileModel[] = [];
    fileDto: FileModel;
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    _postal_code: PostalCodeModel;
    _colognes: CologneModel[];
    _locations: LocationModel[];
    _municipalities: MunicipalityModel[];
    _states_countries_original: StateCountryModel[];
    _states_countries: StateCountryModel[];
    _countries: CountryModel[];
    _search = false;

    selectedFile: string | null = null;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    config: AngularEditorConfig = {
        editable: true,
        spellcheck: true,
        height: '15rem',
        minHeight: '5rem',
        placeholder: 'Entre text aquí...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        toolbarHiddenButtons: [
            ['bold']
        ],
        customClasses: [
            {
                name: "quote",
                class: "quote",
            },
            {
                name: 'redText',
                class: 'redText'
            },
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            },
        ]
    };

    loadingSaving = false;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal) {

        this.getAllProprietorsBySearch = debounce(this.getAllProprietorsBySearch, 500);
        this.getAllTypesPropertyBySearch = debounce(this.getAllTypesPropertyBySearch, 500);
    }

    ngOnInit(): void {
        this.getAllProprietorsBySearch("");
        this.getAllTypesPropertyBySearch("");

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
        if (this._addNewPropertyForm.invalid) {
            return;
        }
        
        this.loadingSaving = true;
        this.updateDto();
        this._store.dispatch(PropertiesActions.addNewProperty({ params: this.property }));
    }

    onClose() {
        this._router.navigate(['/properties/index']).then();
    }

    get controls() {
        return this._addNewPropertyForm.controls;
    }

    listeningActions() {

        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._states_countries_original = state.auth.states_countries;
                this._countries = state.auth.countries;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(PropertiesActions.addNewPropertyComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });

                    this.loadingSaving = false;

                    setTimeout(() => {
                        this._router.navigate(['/properties/index']).then();
                    }, 300);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(proprietorsActions.getAllProprietorsBySearchComplete))
                .subscribe(response => {
                    this.proprietors = response.data.data;
                    this._loadingProprietary = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(PropertiesActions.getAllTypesPropertyBySearchComplete))
                .subscribe(response => {
                    this.typesProperty = response.data.data.data;
                    this._loadingTypesProperty = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(generalActions.fileUploadMultipleComplete))
                .subscribe(response => {
                    switch (response.data.type) {
                        case HttpEventType.Sent:
                            this._uploadError = false;
                            this._progress = 0;
                            break;
                        case HttpEventType.ResponseHeader:
                            break;
                        case HttpEventType.UploadProgress:
                            this._progress = Math.round(response.data.loaded / response.data.total * 100);
                            if (this._progress !== 100) {
                                this._barStatus = String(this._progress) + '%';
                            }
                            if (this._progress === 100) {
                                this._barStatus = 'Espere por favor';
                            }
                            break;
                        case HttpEventType.Response:
                            this._barStatus = 'Completado';
                            this._progress = 0;

                            this.files = [...response.data.body.data]

                            for (let i = 0; i < this.files.length; i++) {
                                this.fileDto = new FileModel();
                                this.fileDto.url = this.files[i].url;
                                this.fileDto.url_complete = this.files[i].url_complete;
                                this.fileDto.name = this.files[i].name;

                                this.urls.push(this.fileDto)
                            }

                            setTimeout(() => this._barStatus = null, 1000);
                            return;
                    }
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(generalActions.getUbicationsComplete))
                .subscribe(response => {
                    if (response.data.success) {
                        this._search = true;
                        this._postal_code = response.data.data.postal_code;
                        this._colognes = response.data.data.colognes;
                        this.controls.cologne.enable();
                        if (this._colognes.length === 1) {
                            this.controls.cologne.setValue(this._colognes[0].id);
                        }
                        this._locations = response.data.data.locations;
                        this.controls.location.enable();
                        if (this._locations.length === 1) {
                            this.controls.location.setValue(this._locations[0].id);
                        }
                        const componentLocation = this._addNewPropertyForm.get('location');
                        if (this._locations.length > 0) {
                            componentLocation.setValidators([Validators.required]);
                            componentLocation.updateValueAndValidity();
                        } else {
                            componentLocation.setValidators(null);
                            componentLocation.updateValueAndValidity();
                        }
                        this._municipalities = response.data.data.municipalities;
                        this.controls.municipality.enable();
                        if (this._municipalities.length === 1) {
                            this.controls.municipality.setValue(this._municipalities[0].id);
                        }
                        const code = this._postal_code.state_code;
                        const states_countries = this._states_countries_original.filter(function (state) {
                            return state.code === code;
                        });
                        this._states_countries = states_countries;
                        this.controls.state_country.setValue(states_countries[0].id);
                        this.controls.state_country.enable();
                        this.controls.country.setValue(1);
                        this.controls.country.enable();
                    } else {
                        this._search = false;
                        this.resetComponents();
                        this.controls.postal_code.setValue('');
                        const messageAlert = this.convertErrorsToString(response.data.errors);
                        Swal.fire(this._messageService.BuildError(messageAlert)).then(() => {
                        });
                    }
                })
        );
    }

    initializeForm(): void {
        this.property = new PropertyModel();
        this._addNewPropertyForm = new FormGroup({
            'name': new FormControl('', Validators.required),
            'address': new FormControl(null),
            'types_properties_id': new FormControl('', Validators.required),
            'proprietors_id': new FormControl('', Validators.required),
            'description': new FormControl(''),

            'maintenance_price': new FormControl('', Validators.required),
            'rental_price': new FormControl(0.00, Validators.required),
            'total_surface': new FormControl(0),
            'covered_surface': new FormControl(0),
            'parking': new FormControl(0),
            'bedroom': new FormControl(0),
            'terrace': new FormControl(0),
            'description_bedroom': new FormControl(''),
            'half_bathroom': new FormControl(0),
            'bathroom': new FormControl(0),
            'years_seniority': new FormControl(0),
            'street': new FormControl(''),
            'exterior_number': new FormControl(''),
            'interior_number': new FormControl(''),
            'cologne': new FormControl({ value: '', disabled: true }, Validators.required),
            'location': new FormControl({ value: '', disabled: true }),
            'municipality': new FormControl({ value: '', disabled: true }, Validators.required),
            'postal_code': new FormControl('', Validators.required),
            'state_country': new FormControl({ value: '', disabled: true }, Validators.required),
            'country': new FormControl({ value: '', disabled: true }, Validators.required),

            'number_parking_spaces': new FormControl(''),
            'basement_assigned_parking': new FormControl(''),
            'name_administration_contact': new FormControl(''),
            'phone_administration_contact': new FormControl(''),
            'email_administration_contact': new FormControl('', Validators.email),
            'name_lobby_contact': new FormControl(''),
            'phone_lobby_contact': new FormControl(''),
            'furnished': new FormControl('', Validators.required),
            'property_number': new FormControl('', Validators.required),
            'includes_internet': new FormControl('', Validators.required),

            'elevators': new FormControl(false),
            'integral_kitchen': new FormControl(false),
            'security': new FormControl(false),
            'playground_area': new FormControl(false),
            'gym': new FormControl(false),
            'party_room': new FormControl(false),
            'multi_purpose_room': new FormControl(false),
            'swimming_pool': new FormControl(false),
            'no_pets': new FormControl(false)
        });
    }

    updateDto() {
        this.property = new PropertyModel();
        this.property.name = this._addNewPropertyForm.get('name').value;
        this.property.description = this._addNewPropertyForm.get('description').value;
        this.property.types_properties_id = this._addNewPropertyForm.get('types_properties_id').value;
        this.property.proprietors_id = this._addNewPropertyForm.get('proprietors_id').value;
        this.property.address = this._addNewPropertyForm.get('address').value;

        this.property.maintenance_price = this._addNewPropertyForm.get('maintenance_price').value;
        this.property.rental_price = this._addNewPropertyForm.get('rental_price').value ?? 0.00;
        this.property.total_surface = this._addNewPropertyForm.get('total_surface').value ?? 0;
        this.property.covered_surface = this._addNewPropertyForm.get('covered_surface').value ?? 0;
        this.property.parking = this._addNewPropertyForm.get('parking').value ?? 0;
        this.property.bedroom = this._addNewPropertyForm.get('bedroom').value ?? 0;
        this.property.description_bedroom = this._addNewPropertyForm.get('description_bedroom').value;
        this.property.half_bathroom = this._addNewPropertyForm.get('half_bathroom').value ?? 0;
        this.property.bathroom = this._addNewPropertyForm.get('bathroom').value ?? 0;
        this.property.years_seniority = this._addNewPropertyForm.get('years_seniority').value ?? 0;

        this.property.street = this._addNewPropertyForm.get('street').value;
        this.property.exterior_number = this._addNewPropertyForm.get('exterior_number').value;
        this.property.interior_number = this._addNewPropertyForm.get('interior_number').value;

        this.property.cologne_id = this._addNewPropertyForm.get('cologne').value;
        this.property.location_id = this._addNewPropertyForm.get('location').value;
        this.property.municipality_id = this._addNewPropertyForm.get('municipality').value;
        this.property.state_country_id = this._addNewPropertyForm.get('state_country').value;
        this.property.country_id = this._addNewPropertyForm.get('country').value;
        this.property.postal_code_id = this._postal_code.id;

        this.property.terrace = this._addNewPropertyForm.get('terrace').value ?? 0;
        this.property.property_number = this._addNewPropertyForm.get('property_number').value;
        this.property.number_parking_spaces = this._addNewPropertyForm.get('number_parking_spaces').value;
        this.property.basement_assigned_parking = this._addNewPropertyForm.get('basement_assigned_parking').value;
        this.property.name_administration_contact = this._addNewPropertyForm.get('name_administration_contact').value;
        this.property.phone_administration_contact = this._addNewPropertyForm.get('phone_administration_contact').value;
        this.property.email_administration_contact = this._addNewPropertyForm.get('email_administration_contact').value;
        this.property.name_lobby_contact = this._addNewPropertyForm.get('name_lobby_contact').value;
        this.property.phone_lobby_contact = this._addNewPropertyForm.get('phone_lobby_contact').value;
        this.property.furnished = this._addNewPropertyForm.get('furnished').value;
        this.property.includes_internet = this._addNewPropertyForm.get('includes_internet').value;

        this.property.elevators = this._addNewPropertyForm.get('elevators').value;
        this.property.integral_kitchen = this._addNewPropertyForm.get('integral_kitchen').value;
        this.property.security = this._addNewPropertyForm.get('security').value;
        this.property.playground_area = this._addNewPropertyForm.get('playground_area').value;
        this.property.gym = this._addNewPropertyForm.get('gym').value;
        this.property.party_room = this._addNewPropertyForm.get('party_room').value;
        this.property.multi_purpose_room = this._addNewPropertyForm.get('multi_purpose_room').value;
        this.property.swimming_pool = this._addNewPropertyForm.get('swimming_pool').value;
        this.property.no_pets = this._addNewPropertyForm.get('no_pets').value;
    }

    updateForm() {
        this._addNewPropertyForm.patchValue({
            name: this.property.name,
            address: this.property.address,
            description: this.property.description,
            types_properties_id: this.property.types_properties_id,
            proprietors_id: this.property.proprietors_id,

            maintenance_price: this.property.maintenance_price,
            rental_price: this.property.rental_price,
            total_surface: this.property.total_surface,
            covered_surface: this.property.covered_surface,
            parking: this.property.parking,
            bedroom: this.property.bedroom,
            description_bedroom: this.property.description_bedroom,
            half_bathroom: this.property.half_bathroom,
            bathroom: this.property.bathroom,
            years_seniority: this.property.years_seniority
        });
    }

    getAllProprietorsBySearch(event) {
        this._loadingProprietary = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(proprietorsActions.getAllProprietorsBySearch({ params: params }));
    }

    getAllTypesPropertyBySearch(event) {
        this._loadingProprietary = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(PropertiesActions.getAllTypesPropertyBySearch({ params: params }));
    }


    onSaveFileMultiple(event) {

        if (event.target.files.length == 0) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const files = input.files;

        if (files && files.length > 5) {
            Swal.fire(this._messageService.BuildError('Solo puedes subir un máximo de cinco archivos', 'Oops...')).then(() => {
            });
            input.value = "";
            return;
        }

        const data = new FormData();
        const MAX_SIZE_MB = 200 //25; // MB
        let totalSizeMB = 0;

        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            totalSizeMB += file.size / (1024 * 1024);

            const fileSizeInMB = file.size / (1024 * 1024); // Bytes → MB
            if (fileSizeInMB > MAX_SIZE_MB) {
                Swal.fire(this._messageService.BuildError(`El archivo ${file.name} excede ${MAX_SIZE_MB}MB (Tamaño: ${fileSizeInMB.toFixed(2)} MB)`, 'Oops...')).then(() => {
                });
                return;
            }

            if (totalSizeMB > MAX_SIZE_MB) {
                Swal.fire({
                    icon: 'error',
                    title: 'Límite excedido',
                    text: `El tamaño total (${totalSizeMB.toFixed(2)} MB) supera los ${MAX_SIZE_MB} MB permitidos.`,
                });
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'Property');

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    onResetFile() {
        this.image = '';
        this.files = [];
        this.urls = [];
        this._progress = 0;
        this._uploadError = false;
    }

    onChangePostalCode(event) {
        if (event.length === 5) {
            const params = {
                postal_code: event
            };
            this._store.dispatch(generalActions.getUbications({ params: params }));
        } else if (this._search) {
            this.resetComponents();
        }
    }

    onChangeCountry(country_id) {
        this._area = 0;
        for (const country of this._countries) {
            if (+country_id === country.id) {
                this._area = country.phone_code;
                break;
            }
        }
    }

    resetComponents() {
        this._colognes = this._locations = this._municipalities = [];
        this._states_countries = this._states_countries_original;
        this.controls.cologne.setValue('');
        this.controls.cologne.disable();
        this.controls.location.setValue('');
        this.controls.location.disable();
        this.controls.municipality.setValue('');
        this.controls.municipality.disable();
        this.controls.state_country.setValue('');
        this.controls.state_country.disable();
        this.controls.country.setValue('');
        this.controls.country.disable();
    }

    convertErrorsToString(errors) {
        let newError = '';
        for (const key in errors) {
            if (Object.prototype.hasOwnProperty.call(errors, key)) {
                newError += errors[key] + '<br>';
            }
        }
        return newError.substring(0, newError.length - 4).toUpperCase();
    }

    previewFile(url: string) {
        this.selectedFile = url;
    }

    deleteImage(index: number, event: Event): void {
        event.stopPropagation();
        this.urls.splice(index, 1);
    }

    downloadImage(url: string, nameOriginal: string) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = nameOriginal;
        link.click();
    }
}
