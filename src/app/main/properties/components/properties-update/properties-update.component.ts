import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { debounce } from 'lodash';
import Swal from 'sweetalert2';

import * as PropertiesActions from '../../redux/properties.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { PropertyModel } from '../../models/property.model';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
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
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FileModel } from 'app/main/common/models/file.model';

@Component({
    selector: 'app-properties-update',
    templateUrl: './properties-update.component.html',
    styleUrls: ['./properties-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class PropertiesUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    MAX_SIZE_MB: number = 200; // MB
    MAX_COUNT_FILE: number = 20;
    property: PropertyModel;
    _updatePropertyForm: FormGroup;
    _submitted = false;

    _use_cfdis: UseCFDIModel[];

    public properties: any[] = [];

    private _subscription = new Subscription();

    _area = 52;

    _loadingProprietary = false;
    proprietors: ProprietaryModel[];
    _proprietary: ProprietaryModel;

    _loadingTypesProperty = false;
    typesProperty: any[];
    _typeProperty: any;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    maintenancePrice =
        [{ id: 'INCLUDING', name: 'Incluido' },
        { id: 'NOT_INCLUDED', name: 'No incluido' },
        ];

    yesOrNot =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    files: any[] = [];
    anyFiles: FileModel[] = [];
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

    htmlContent = '';
    selectedFile: string | null = null;

    autoplay: boolean = false;
    controlsVideo: boolean = true;
    loop: boolean = false;

    config: AngularEditorConfig = {
        editable: true,
        sanitize: false,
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
        private _modalService: NgbModal,
        private _dateFormatPipe: DateFormatPipe,
        private sanitizer: DomSanitizer) {

        this.property = new PropertyModel();
        this.getAllProprietorsBySearch = debounce(this.getAllProprietorsBySearch, 500);
        this.getAllTypesPropertyBySearch = debounce(this.getAllTypesPropertyBySearch, 500);
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {

            if (this.property.proprietors) {
                this.proprietors = [...this.property.proprietors];
                var ids = this.proprietors.map((item) => item.id);
                this._updatePropertyForm.get('proprietors_id').setValue(ids);
            }

            if (this.property.typeProperty) {
                this.typesProperty = [this.property.typeProperty];
                this._updatePropertyForm.get('types_properties_id').setValue(this.property.typeProperty.id);
            }

            this.controls.postal_code.setValue(String(this.property.postal_code != undefined ? this.property.postal_code.code : ""));
        }, 1000);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate() {
        this._submitted = true;

        if (this._updatePropertyForm.invalid) {
            return;
        }

        this.loadingSaving = true;

        let id = this.property.id;

        this.property = new PropertyModel();
        this.property.id = id;
        this.property.name = this._updatePropertyForm.get('name').value;
        this.property.description = this.htmlContent;
        this.property.types_properties_id = this._updatePropertyForm.get('types_properties_id').value;
        this.property.proprietors_id = this._updatePropertyForm.get('proprietors_id').value;
        this.property.address = this._updatePropertyForm.get('address').value;

        this.property.maintenance_price = this._updatePropertyForm.get('maintenance_price').value;
        this.property.rental_price = this._updatePropertyForm.get('rental_price').value ?? 0.00;
        this.property.total_surface = this._updatePropertyForm.get('total_surface').value ?? 0;
        this.property.covered_surface = this._updatePropertyForm.get('covered_surface').value ?? 0;
        this.property.parking = this._updatePropertyForm.get('parking').value ?? 0;
        this.property.bedroom = this._updatePropertyForm.get('bedroom').value ?? 0;
        this.property.description_bedroom = this._updatePropertyForm.get('description_bedroom').value;
        this.property.half_bathroom = this._updatePropertyForm.get('half_bathroom').value ?? 0;
        this.property.bathroom = this._updatePropertyForm.get('bathroom').value ?? 0;
        this.property.years_seniority = this._updatePropertyForm.get('years_seniority').value ?? 0;

        this.property.street = this._updatePropertyForm.get('street').value;
        this.property.exterior_number = this._updatePropertyForm.get('exterior_number').value;
        this.property.interior_number = this._updatePropertyForm.get('interior_number').value;

        this.property.cologne_id = this._updatePropertyForm.get('cologne').value;
        this.property.location_id = this._updatePropertyForm.get('location').value;
        this.property.municipality_id = this._updatePropertyForm.get('municipality').value;
        this.property.state_country_id = this._updatePropertyForm.get('state_country').value;
        this.property.country_id = this._updatePropertyForm.get('country').value;
        this.property.postal_code_id = this._postal_code.id;

        this.property.terrace = this._updatePropertyForm.get('terrace').value ?? 0;
        this.property.property_number = this._updatePropertyForm.get('property_number').value;
        this.property.number_parking_spaces = this._updatePropertyForm.get('number_parking_spaces').value;
        this.property.basement_assigned_parking = this._updatePropertyForm.get('basement_assigned_parking').value;
        this.property.name_administration_contact = this._updatePropertyForm.get('name_administration_contact').value;
        this.property.phone_administration_contact = this._updatePropertyForm.get('phone_administration_contact').value;
        this.property.email_administration_contact = this._updatePropertyForm.get('email_administration_contact').value;
        this.property.name_lobby_contact = this._updatePropertyForm.get('name_lobby_contact').value;
        this.property.phone_lobby_contact = this._updatePropertyForm.get('phone_lobby_contact').value;
        this.property.furnished = this._updatePropertyForm.get('furnished').value;
        this.property.includes_internet = this._updatePropertyForm.get('includes_internet').value;

        this.property.elevators = this._updatePropertyForm.get('elevators').value;
        this.property.integral_kitchen = this._updatePropertyForm.get('integral_kitchen').value;
        this.property.security = this._updatePropertyForm.get('security').value;
        this.property.playground_area = this._updatePropertyForm.get('playground_area').value;
        this.property.gym = this._updatePropertyForm.get('gym').value;
        this.property.party_room = this._updatePropertyForm.get('party_room').value;
        this.property.multi_purpose_room = this._updatePropertyForm.get('multi_purpose_room').value;
        this.property.swimming_pool = this._updatePropertyForm.get('swimming_pool').value;
        this.property.no_pets = this._updatePropertyForm.get('no_pets').value;
        this.property.any_files = this.anyFiles;

        this._store.dispatch(PropertiesActions.updateProperty({ params: this.property }));
    }

    onClose() {
        this._router.navigate(['/properties/index']).then();
    }

    get controls() {
        return this._updatePropertyForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._states_countries_original = state.auth.states_countries;
                    this._countries = state.auth.countries;
                    this.property = state.propertiesStore.property;

                    this.MAX_SIZE_MB = state.auth.info_file[0].max_sum_size_file_mb;
                    this.MAX_COUNT_FILE = state.auth.info_file[2].max_count_file;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(PropertiesActions.updatePropertyComplete))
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
                                this.fileDto.mime_type = this.files[i].mime_type;
                                this.fileDto.folder_name = this.files[i].folder_name;

                                this.anyFiles.push(this.fileDto);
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
                        const componentLocation = this._updatePropertyForm.get('location');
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

                        if (this.property && this.property.postal_code.code === this._postal_code.code) {
                            this.controls.cologne.setValue(this.property.cologne?.id);
                            if (this.property.location) {
                                this.controls.location.setValue(this.property.location.id);
                            }
                            this.controls.municipality.setValue(this.property.municipality?.id);
                            this.controls.state_country.setValue(this.property.state_country?.id);
                        }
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

        const unsafeHtml = this.property.description?.toString();

        this.htmlContent = unsafeHtml;

        this._updatePropertyForm = new FormGroup({
            'name': new FormControl(this.property.name, Validators.required),
            'address': new FormControl(this.property.address),
            'types_properties_id': new FormControl(this.property.types_properties_id, Validators.required),
            'proprietors_id': new FormControl(this.property.proprietors_id, Validators.required),
            'maintenance_price': new FormControl(this.property.maintenance_price, Validators.required),
            'rental_price': new FormControl(this.property.rental_price, Validators.required),
            'total_surface': new FormControl(this.property.total_surface),
            'covered_surface': new FormControl(this.property.covered_surface),
            'parking': new FormControl(this.property.parking),
            'bedroom': new FormControl(this.property.bathroom),
            'terrace': new FormControl(this.property.terrace),
            'description_bedroom': new FormControl(this.property.description_bedroom),
            'half_bathroom': new FormControl(this.property.half_bathroom),
            'bathroom': new FormControl(this.property.bathroom),
            'years_seniority': new FormControl(this.property.years_seniority),
            'street': new FormControl(this.property.street),
            'exterior_number': new FormControl(this.property.exterior_number),
            'interior_number': new FormControl(this.property.interior_number),
            'cologne': new FormControl({ value: '', disabled: true }, Validators.required),
            'location': new FormControl({ value: '', disabled: true }),
            'municipality': new FormControl({ value: '', disabled: true }, Validators.required),
            'postal_code': new FormControl('', Validators.required),
            'state_country': new FormControl({ value: '', disabled: true }, Validators.required),
            'country': new FormControl({ value: '', disabled: true }, Validators.required),

            'number_parking_spaces': new FormControl(this.property.number_parking_spaces),
            'basement_assigned_parking': new FormControl(this.property.basement_assigned_parking),
            'name_administration_contact': new FormControl(this.property.name_administration_contact),
            'phone_administration_contact': new FormControl(this.property.phone_administration_contact),
            'email_administration_contact': new FormControl(this.property.email_administration_contact, Validators.email),
            'name_lobby_contact': new FormControl(this.property.name_lobby_contact),
            'phone_lobby_contact': new FormControl(this.property.phone_lobby_contact),
            'furnished': new FormControl(this.property.furnished, Validators.required),
            'property_number': new FormControl(this.property.property_number, Validators.required),
            'includes_internet': new FormControl(this.property.includes_internet, Validators.required),

            // new fields
            'elevators': new FormControl(this.property?.elevators),
            'integral_kitchen': new FormControl(this.property?.integral_kitchen),
            'security': new FormControl(this.property?.security),
            'playground_area': new FormControl(this.property?.playground_area),
            'gym': new FormControl(this.property?.gym),
            'party_room': new FormControl(this.property?.party_room),
            'multi_purpose_room': new FormControl(this.property?.multi_purpose_room),
            'swimming_pool': new FormControl(this.property?.swimming_pool),
            'no_pets': new FormControl(this.property?.no_pets),
        });

        this.anyFiles = JSON.parse(JSON.stringify(this.property.any_files));
    }

    updateDto() {
        this.property = Object.assign(this.property, this._updatePropertyForm.value);
    }

    onChangeSelectedProduct(event) {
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

        if (files && files.length > (this.MAX_COUNT_FILE - this.anyFiles.length)) {
            Swal.fire(this._messageService.BuildError(`Solo puedes subir un máximo de ${this.MAX_COUNT_FILE} archivos`, 'Máximo de archivos')).then(() => {
            });
            input.value = "";
            return;
        }

        const data = new FormData();
        let totalSizeMB = 0;

        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            totalSizeMB += file.size / (1024 * 1024);

            const fileSizeInMB = file.size / (1024 * 1024); // Bytes → MB
            if (fileSizeInMB > this.MAX_SIZE_MB) {
                Swal.fire(this._messageService.BuildError(`El archivo ${file.name} excede ${this.MAX_SIZE_MB}MB (Tamaño: ${fileSizeInMB.toFixed(2)} MB)`, 'Tamaño del archivo')).then(() => {
                });
                return;
            }

            if (totalSizeMB > this.MAX_SIZE_MB) {
                Swal.fire({
                    icon: 'error',
                    title: 'Límite excedido',
                    text: `El tamaño total (${totalSizeMB.toFixed(2)} MB) supera los ${this.MAX_SIZE_MB} MB permitidos.`,
                });
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'Property');
        data.append("folder_name", this.property.folder_name);

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    onResetFile() {
        this.files = [];
        this.anyFiles = [];
        this._progress = 0;
        this._uploadError = false;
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

    previewFile(url: string) {
        this.selectedFile = url;
    }

    deleteImage(index: number, event: Event): void {
        event.stopPropagation();
        this.anyFiles.splice(index, 1);
    }

    // Métodos para determinar el tipo de archivo
    isDocument(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['pdf', 'doc', 'docx'].includes(ext || '');
    }

    isImage(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['jpeg', 'jpg', 'png', 'gif', 'svg'].includes(ext || '');
    }

    isVideo(url: string): boolean {
        const ext = url.split('.').pop()?.toLowerCase();
        return ['mp4', 'mov', 'avi', 'webm'].includes(ext || '');
    }

    // Obtener el nombre del archivo sin la ruta
    getFileName(url: string): string {
        return url.split('/').pop() || 'documento';
    }

    // Obtener el tipo MIME para videos
    getVideoType(url: string): string {
        const ext = url.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'mp4': return 'video/mp4';
            case 'mov': return 'video/quicktime';
            case 'avi': return 'video/x-msvideo';
            case 'webm': return 'video/webm';
            default: return 'video/mp4';
        }
    }

    downloadFile(url: string, filename: string) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = filename;
        link.click();
    }

    isWordFile(url: string): boolean {
        if (!url) return false;
        const lowerUrl = url.toLowerCase();
        return lowerUrl.endsWith('.doc') || lowerUrl.endsWith('.docx');
    }

    isPdfFile(url: string): boolean {
        if (!url) return false;
        const lowerUrl = url.toLowerCase();
        return lowerUrl.endsWith('.pdf');
    }

    setAsPostImage(index: number, event: Event): void {
        const shouldBeMainImage = (event.target as HTMLInputElement).checked;

        // 1. Resetear todas las imágenes
        this.anyFiles.forEach(file => file.post_image = false);

        // 2. Si el checkbox estaba marcado, hacer esta imagen la principal
        if (shouldBeMainImage) {
            this.anyFiles[index].post_image = true;
        }
        // Si estaba desmarcado, no hacer nada más (todas quedan en false)
    }
}
