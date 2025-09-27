import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import Swal from 'sweetalert2';

import * as proprietorsActions from '../../redux/proprietors.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { ProprietaryModel } from '../../models/proprietary.model';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import * as generalActions from '../../../common/redux/general.actions';
import { PaymentMethodModel } from 'app/main/common/models/payment-method.model';
import { PaymentFormatModel } from 'app/main/common/models/payment-format.model';
import { FiscalRegimenModel } from 'app/main/common/models/fiscal-regimen.model';
import { PostalCodeModel } from 'app/main/common/models/postal-code.model';
import { CologneModel } from 'app/main/common/models/cologne.model';
import { LocationModel } from 'app/main/common/models/location.model';
import { MunicipalityModel } from 'app/main/common/models/municipality.model';
import { StateCountryModel } from 'app/main/common/models/state-country.model';
import { CountryModel } from 'app/main/common/models/country.model';

@Component({
    selector: 'app-proprietors-update',
    templateUrl: './proprietors-update.component.html',
    styleUrls: ['./proprietors-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ProprietorsUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    proprietary: ProprietaryModel;
        _updateProprietaryForm: FormGroup;
        _submitted = false;
        _area = 0;
        _payment_methods: PaymentMethodModel[];
        _payment_format_read_only = true;
        _payment_formats: PaymentFormatModel[];
        _filter_payment_formats: PaymentFormatModel[];
        _fiscal_regimens: FiscalRegimenModel[];
        _use_cfdis: UseCFDIModel[];
    
        _rfc_generic = false;
        _postal_code: PostalCodeModel;
        _colognes: CologneModel[];
        _locations: LocationModel[];
        _municipalities: MunicipalityModel[];
        _states_countries_original: StateCountryModel[];
        _states_countries: StateCountryModel[];
        _countries: CountryModel[];
        _search = false;
    
        private _subscription = new Subscription();
    
        constructor(private _store: Store<AppState>,
                    private _actions$: Actions,
                    private _router: Router,
                    private _messageService: MessageService) {
        }
    
        ngOnInit(): void {
            this.listeningActions();
            this.initializeForm();
        }
    
        ngAfterViewInit(): void {
            setTimeout(() => {
                if (this.proprietary.payment_term) {
                    this.controls.payment_term.setValue(this.proprietary.payment_term);
                }
                if (this.proprietary.payment_method) {
                    this.onChangePaymentMethod(this.proprietary.payment_method.id);
                    this.controls.payment_method.setValue(this.proprietary.payment_method.id);
    
                    if (this.proprietary.payment_format) {
                        this.controls.payment_format.setValue(this.proprietary.payment_format.id);
                    }
                }
                this.controls.postal_code.setValue(String(this.proprietary.postal_code != undefined ? this.proprietary.postal_code.code : ""));
            }, 0);
        }
    
        ngOnDestroy(): void {
            if (this._subscription) {
                this._subscription.unsubscribe();
            }
        }
    
        onChangeRFC(event) {
            if (event === 'XAXX010101000') {
                this._rfc_generic = true;
                this._updateProprietaryForm.get('fiscal_regimen').setValue(12);
                this._updateProprietaryForm.get('use_cfdi').setValue(22);
                this._updateProprietaryForm.get('postal_code').setValue('15820');
                this.onChangePostalCode('15820');
                this._updateProprietaryForm.get('payment_method').setValue(1);
                this.onChangePaymentMethod(1);
                this._updateProprietaryForm.get('payment_format').setValue(1);
    
                this.controls.fiscal_regimen.disable();
                this.controls.use_cfdi.disable();
                this.controls.payment_method.disable();
                this.controls.payment_format.disable();
            } else {
                this._rfc_generic = false;
    
                this.controls.fiscal_regimen.enable();
                this.controls.use_cfdi.enable();
                this.controls.payment_method.enable();
                this.controls.payment_format.enable();
            }
        }
    
        onChangePostalCode(event) {
            if (event.length === 5) {
                const params = {
                    postal_code: event
                };
                this._store.dispatch(generalActions.getUbications({params: params}));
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
    
        onChangePaymentMethod(event) {
            if (event) {
                let methodPayment = this._payment_methods.find(method_payment => method_payment.id === event);
                if (methodPayment.key_sat === 'PUE') {
                    this._filter_payment_formats = this._payment_formats.filter(payment_format => payment_format.key_sat !== '99');
                    this._updateProprietaryForm.get('payment_format').setValue(null);
                } else if (methodPayment.key_sat === 'PPD') {
                    this._filter_payment_formats = this._payment_formats.filter(payment_format => payment_format.key_sat === '99');
                    this._updateProprietaryForm.get('payment_format').setValue(this._filter_payment_formats[0].id);
                }
                this._payment_format_read_only = false;
            } else {
                this._updateProprietaryForm.get('payment_format').setValue(null);
                this._filter_payment_formats = [];
                this._payment_format_read_only = true;
            }
        }
    
        onUpdate(): void {
            this._submitted = true;
            if (this._updateProprietaryForm.invalid) {
                return;
            }
    
            const ProprietaryUpdate = {
                'id': this._updateProprietaryForm.get('id').value,
                'reason_social': this._updateProprietaryForm.get('reason_social').value,
                'rfc': this._updateProprietaryForm.get('rfc').value,
                'email': this._updateProprietaryForm.get('email').value,
                'cellphone': this._updateProprietaryForm.get('cellphone').value,
                'phone': this._updateProprietaryForm.get('phone').value,
                'street': this._updateProprietaryForm.get('street').value,
                'exterior_number': this._updateProprietaryForm.get('exterior_number').value,
                'interior_number': this._updateProprietaryForm.get('interior_number').value,
                'payment_term': this._updateProprietaryForm.get('payment_term').value,
                'contact_name': this._updateProprietaryForm.get('contact_name').value,
                'contact_email': this._updateProprietaryForm.get('contact_email').value,
                'contact_phone': this._updateProprietaryForm.get('contact_phone').value,
                'fiscal_regimen_id': this._updateProprietaryForm.get('fiscal_regimen').value,
                'use_cfdi_id': this._updateProprietaryForm.get('use_cfdi').value,
                'payment_method_id': this._updateProprietaryForm.get('payment_method').value,
                'payment_format_id': this._updateProprietaryForm.get('payment_format').value,
                'cologne_id': this._updateProprietaryForm.get('cologne').value,
                'location_id': this._updateProprietaryForm.get('location').value,
                'municipality_id': this._updateProprietaryForm.get('municipality').value,
                'state_country_id': this._updateProprietaryForm.get('state_country').value,
                'country_id': this._updateProprietaryForm.get('country').value,
                'postal_code_id': this._postal_code.id
            };
    
            this._store.dispatch(proprietorsActions.updateProprietary({params: ProprietaryUpdate}));
        }
    
        onClose(): void {
            this._router.navigate(['/proprietors/index']).then();
        }
    
        get controls() {
            return this._updateProprietaryForm.controls;
        }
    
        listeningActions() {
            this._subscription.add(this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._payment_formats = state.auth.payment_formats;
                    this._payment_methods = state.auth.payment_methods;
                    this._fiscal_regimens = state.auth.fiscal_regimens;
                    this._use_cfdis = state.auth.use_cfdis;
                    this._states_countries_original = state.auth.states_countries;
                    this._countries = state.auth.countries;
                    this.proprietary = state.proprietorsStore.proprietary;
                }
            }));
    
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
                            const componentLocation = this._updateProprietaryForm.get('location');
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
    
                            if (this.proprietary && this.proprietary.postal_code.code === this._postal_code.code) {
                                this.controls.cologne.setValue(this.proprietary.cologne?.id);
                                if (this.proprietary.location) {
                                    this.controls.location.setValue(this.proprietary.location.id);
                                }
                                this.controls.municipality.setValue(this.proprietary.municipality?.id);
                                this.controls.state_country.setValue(this.proprietary.state_country?.id);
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
    
            this._subscription.add(
                this._actions$
                    .pipe(ofType(proprietorsActions.updateProprietaryComplete))
                    .subscribe(response => {
                        const messAlert = response.data.message;
                        Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                        });
                        setTimeout(() => {
                            this._router.navigate(['proprietors/index']).then();
                        }, 300);
                    })
            );
        }
    
        initializeForm() {
            this._updateProprietaryForm = new FormGroup({
                'id': new FormControl(this.proprietary.id, Validators.required),
                'reason_social': new FormControl(this.proprietary.reason_social, Validators.required),
                'rfc': new FormControl(this.proprietary.rfc, Validators.required),
                'fiscal_regimen': new FormControl(this.proprietary.fiscal_regimen?.id, Validators.required),
                'use_cfdi': new FormControl(this.proprietary.use_cfdi?.id, Validators.required),
                'email': new FormControl(this.proprietary.email, Validators.email),
                'cellphone': new FormControl(this.proprietary.cellphone),
                'phone': new FormControl(this.proprietary.phone),
                'street': new FormControl(this.proprietary.street),
                'exterior_number': new FormControl(this.proprietary.exterior_number),
                'interior_number': new FormControl(this.proprietary.interior_number),
                'cologne': new FormControl({value: '', disabled: true}, Validators.required),
                'location': new FormControl({value: '', disabled: true}),
                'municipality': new FormControl({value: '', disabled: true}, Validators.required),
                'postal_code': new FormControl('', Validators.required),
                'state_country': new FormControl({value: '', disabled: true}, Validators.required),
                'country': new FormControl({value: '', disabled: true}, Validators.required),
                'payment_term': new FormControl(''),
                'payment_method': new FormControl(''),
                'payment_format': new FormControl(''),
                'contact_name': new FormControl(this.proprietary.contact_name),
                'contact_email': new FormControl(this.proprietary.contact_email, Validators.email),
                'contact_phone': new FormControl(this.proprietary.contact_phone)
            });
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
}
