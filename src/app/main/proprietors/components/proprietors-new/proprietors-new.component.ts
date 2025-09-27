import { AfterViewInit, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import Swal from 'sweetalert2';

import { AppState } from '../../../common/redux/general.reducers';
import * as proprietorsActions from '../../redux/proprietors.actions';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import * as generalActions from 'app/main/common/redux/general.actions';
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
    selector: 'app-proprietors-new',
    templateUrl: './proprietors-new.component.html',
    styleUrls: ['./proprietors-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ProprietorsNewComponent implements OnInit, AfterViewInit, OnDestroy {

   _addNewProprietaryForm: FormGroup;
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
               this.controls.country.setValue(1);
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
               this._addNewProprietaryForm.get('fiscal_regimen').setValue(12);
               this._addNewProprietaryForm.get('use_cfdi').setValue(22);
               this._addNewProprietaryForm.get('postal_code').setValue('15820');
               this.onChangePostalCode('15820');
               this._addNewProprietaryForm.get('payment_method').setValue(1);
               this.onChangePaymentMethod(1);
               this._addNewProprietaryForm.get('payment_format').setValue(1);
   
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
                   this._addNewProprietaryForm.get('payment_format').setValue(null);
               } else if (methodPayment.key_sat === 'PPD') {
                   this._filter_payment_formats = this._payment_formats.filter(payment_format => payment_format.key_sat === '99');
                   this._addNewProprietaryForm.get('payment_format').setValue(this._filter_payment_formats[0].id);
               }
               this._payment_format_read_only = false;
           } else {
               this._addNewProprietaryForm.get('payment_format').setValue(null);
               this._filter_payment_formats = [];
               this._payment_format_read_only = true;
           }
       }
   
       onCreate(): void {
           this._submitted = true;
           if (this._addNewProprietaryForm.invalid) {
               return;
           }
   
           const Proprietary = {
               'reason_social': this._addNewProprietaryForm.get('reason_social').value,
               'rfc': this._addNewProprietaryForm.get('rfc').value,
               'email': this._addNewProprietaryForm.get('email').value,
               'cellphone': this._addNewProprietaryForm.get('cellphone').value,
               'phone': this._addNewProprietaryForm.get('phone').value,
               'street': this._addNewProprietaryForm.get('street').value,
               'exterior_number': this._addNewProprietaryForm.get('exterior_number').value,
               'interior_number': this._addNewProprietaryForm.get('interior_number').value,
               'payment_term': this._addNewProprietaryForm.get('payment_term').value,
               'contact_name': this._addNewProprietaryForm.get('contact_name').value,
               'contact_email': this._addNewProprietaryForm.get('contact_email').value,
               'contact_phone': this._addNewProprietaryForm.get('contact_phone').value,
               'fiscal_regimen_id': this._addNewProprietaryForm.get('fiscal_regimen').value,
               'use_cfdi_id': this._addNewProprietaryForm.get('use_cfdi').value,
               'payment_method_id': this._addNewProprietaryForm.get('payment_method').value,
               'payment_format_id': this._addNewProprietaryForm.get('payment_format').value,
               'cologne_id': this._addNewProprietaryForm.get('cologne').value,
               'location_id': this._addNewProprietaryForm.get('location').value,
               'municipality_id': this._addNewProprietaryForm.get('municipality').value,
               'state_country_id': this._addNewProprietaryForm.get('state_country').value,
               'country_id': this._addNewProprietaryForm.get('country').value,
               'postal_code_id': this._postal_code.id
           };
   
           this._store.dispatch(proprietorsActions.addNewProprietary({params: Proprietary}));
       }
   
       onClose(): void {
           this._router.navigate(['/proprietors/index']).then();
       }
   
       get controls() {
           return this._addNewProprietaryForm.controls;
       }
   
       listeningActions() {
           this._subscription.add(this._store.subscribe((state) => {
               if (state.auth.auth) {
                   this._payment_methods = state.auth.payment_methods;
                   this._payment_formats = state.auth.payment_formats;
                   this._fiscal_regimens = state.auth.fiscal_regimens;
                   this._use_cfdis = state.auth.use_cfdis;
                   this._states_countries_original = state.auth.states_countries;
                   this._countries = state.auth.countries;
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
                           const componentLocation = this._addNewProprietaryForm.get('location');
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
   
           this._subscription.add(
               this._actions$
                   .pipe(ofType(proprietorsActions.addNewProprietaryComplete))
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
           this._addNewProprietaryForm = new FormGroup({
               'reason_social': new FormControl('', Validators.required),
               'rfc': new FormControl('', Validators.required),
               'fiscal_regimen': new FormControl('', Validators.required),
               'use_cfdi': new FormControl(3, Validators.required),
               'email': new FormControl('', Validators.email),
               'cellphone': new FormControl(''),
               'phone': new FormControl(''),
               'street': new FormControl(''),
               'exterior_number': new FormControl(''),
               'interior_number': new FormControl(''),
               'cologne': new FormControl({value: '', disabled: true}, Validators.required),
               'location': new FormControl({value: '', disabled: true}),
               'municipality': new FormControl({value: '', disabled: true}, Validators.required),
               'postal_code': new FormControl('', Validators.required),
               'state_country': new FormControl({value: '', disabled: true}, Validators.required),
               'country': new FormControl({value: '', disabled: true}, Validators.required),
               'payment_term': new FormControl(''),
               'payment_method': new FormControl(''),
               'payment_format': new FormControl(''),
               'contact_name': new FormControl(''),
               'contact_email': new FormControl('', Validators.email),
               'contact_phone': new FormControl('')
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
