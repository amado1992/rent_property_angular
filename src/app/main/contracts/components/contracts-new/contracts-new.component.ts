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
import * as contractsActions from '../../redux/contracts.actions';
import { MessageService } from '../../../common/services/message.service';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { ContractModel } from '../../models/contract.model';
import * as propertiesActions from '../../../properties/redux/properties.actions';
import { CustomerModel } from 'app/main/customers/models/customer.model';
import * as customersActions from '../../../customers/redux/customers.actions';
import { PropertyModel } from 'app/main/properties/models/property.model';
import { PaymentMethodModel } from 'app/main/common/models/payment-method.model';
import { PaymentFormatModel } from 'app/main/common/models/payment-format.model';
import * as generalActions from 'app/main/common/redux/general.actions';
import { HttpEventType } from '@angular/common/http';
import * as IvaConstants from '../../../common/utils/iva.const';

@Component({
    selector: 'app-contracts-new',
    templateUrl: './contracts-new.component.html',
    styleUrls: ['./contracts-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ContractsNewComponent implements OnInit, OnDestroy {

    _addNewContractForm: FormGroup;
    _submitted = false;

    public contracts: any[] = [];

    private _subscription = new Subscription();

    contract: ContractModel;

    _area: number = 52;
    productIds: number[] = [];

    _products: any[] = [];
    _loadingProduct: boolean;

    _loadingProperty = false;
    properties: PropertyModel[];
    _property: PropertyModel;

    _loadingTypesLease = false;
    typesLease: any[];
    _typeLease: any;

    maintenancePrice =
        [{ id: 'INCLUDING', name: 'Incluido' },
        { id: 'NOT_INCLUDED', name: 'No incluido' },
        ];

    percentages =
        [{ id: 1, name: '1%' },
        { id: 2, name: '2%' },
        { id: 3, name: '3%' },
        { id: 4, name: '4%' },
        { id: 5, name: '5%' },
        { id: 6, name: '6%' },
        { id: 7, name: '7%' },
        { id: 8, name: '8%' },
        { id: 9, name: '9%' },
        { id: 10, name: '10%' },
        ];

    yesOrNot =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    _loadingCustomer = false;
    _customers: CustomerModel[];
    _customer: CustomerModel;
    customer: CustomerModel = new CustomerModel();

    _payment_methods: PaymentMethodModel[];
    _payment_formats: PaymentFormatModel[];
    types_template: any[];
    note: string;
    companies: any[];

    _totals: any[] = [{
        total_services_products: 0.00,
        fee: 0.00,
        subtotal_monthly_expense_without_tax: 0.00,
        total_tax: 0.00,
        total_monthly_expense: 0.00,
        total_final_expense: 0.00
    }];

    files: any[] = [];
    urls: any[] = [];
    urlsComplete: any[] = [];
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    selectedFile: string | null = null;
    feeOnetime: number = 0.00;
    guaranteeDepositFee: number = 0.00;
    guaranteeDepositProprietaryFee: number = 0.00;

    ivaLegalPolicy: number = 0.00;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    status =
        [{ id: 'FINALIZED', name: 'Finalizado' },
        { id: 'ACTIVE', name: 'Activo' },
        { id: 'CANCELED', name: 'Cancelado' }
        ];

    loadingSaving: boolean = false;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal) {

        this.getAllPropertiesBySearch = debounce(this.getAllPropertiesBySearch, 500);
        this.getAllTypesLeaseBySearch = debounce(this.getAllTypesLeaseBySearch, 500);
        this.getAllCustomers = debounce(this.getAllCustomers, 500);
    }

    ngOnInit(): void {
        this.initializeForm();

        this.getAllPropertiesBySearch("");
        this.getAllTypesLeaseBySearch("");
        this.listeningActions();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate() {
        this._submitted = true;
        if (this._addNewContractForm.invalid) {
            return;
        }

        let existProductNotSelect = false;

        if (this._products != undefined) {
            if (this._products.length > 0) {
                this._products.forEach(product => {
                    if (!product.product_id) {
                        existProductNotSelect = true;
                        return;
                    }
                });
            }
        }

        if (existProductNotSelect) {
            Swal.fire(this._messageService.BuildError('Seleccione un producto'));
            return;
        }

        this.loadingSaving = true;
        this.updateDto();
        this._store.dispatch(contractsActions.addNewContract({ params: this.contract }));
    }

    onClose() {
        this._router.navigate(['/contracts/index']).then();
    }

    get controls() {
        return this._addNewContractForm.controls;
    }

    listeningActions() {

        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._payment_methods = state.auth.payment_methods;
                this._payment_formats = state.auth.payment_formats;
                this.types_template = state.auth.type_template;
                this.note = state.auth.note;
                this.companies = state.auth.companies;

                const _payment_format = this._payment_formats.find(function (row) {
                    return row.key_sat == '03';
                });

                this._addNewContractForm.get('payment_formats_id').setValue(_payment_format.id);
                this._addNewContractForm.get('note').setValue(this.note);
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.addNewContractComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });

                    this.loadingSaving = false;
                    
                    setTimeout(() => {
                        this._router.navigate(['/contracts/index']).then();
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
                .pipe(ofType(contractsActions.getTypesLeaseBySearchComplete))
                .subscribe(response => {
                    this.typesLease = response.data.data.data;
                    this._loadingTypesLease = false;

                    const _typesLease = this.typesLease.find(function (row) {
                        return row.name == 'Comercial';
                    });

                    this._addNewContractForm.get('types_leases_id').setValue(_typesLease.id);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(customersActions.getAllCustomersBySearchComplete))
                .subscribe(response => {
                    this._customers = response.data.data;
                    this._loadingCustomer = false;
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
                                this.urls.push(this.files[i].url)
                                this.urlsComplete.push(this.files[i])
                            }

                            setTimeout(() => this._barStatus = null, 1000);
                            return;
                    }
                })
        );
    }

    initializeForm(): void {
        this.contract = new ContractModel();
        this._addNewContractForm = new FormGroup({
            'lease_start_date': new FormControl('', Validators.required),
            'lease_end_date': new FormControl(''),
            'status': new FormControl('ACTIVE'),
            'maintenance_price': new FormControl(''),
            'rental_price': new FormControl(0.01, Validators.required),
            'internet': new FormControl(0.01),
            'payment_term': new FormControl(30, Validators.required),

            'customers_id': new FormControl('', Validators.required),
            'properties_id': new FormControl('', Validators.required),
            'types_leases_id': new FormControl(null, Validators.required),
            'payment_formats_id': new FormControl(null, Validators.required),

            'legal_policy': new FormControl(0.00),
            'percent': new FormControl(5, Validators.required),
            'total_initial_onetime_expense': new FormControl(0.00),
            'guarantee_deposit': new FormControl(0.00),
            'guarantee_deposit_proprietary': new FormControl(0.00),
            'total_guarantee_deposit': new FormControl(0.00),
            'total_guarantee_deposit_proprietary': new FormControl(0.00),
            'guarantee_deposit_percent': new FormControl(5, Validators.required),
            'include_first_payment_receipt': new FormControl(true, Validators.required),
            'iva': new FormControl(IvaConstants.IVA_MEXICO),

            // new fields
            'elevators': new FormControl(false),
            'integral_kitchen': new FormControl(false),
            'security': new FormControl(false),
            'playground_area': new FormControl(false),
            'gym': new FormControl(false),
            'party_room': new FormControl(false),
            'multi_purpose_room': new FormControl(false),
            'swimming_pool': new FormControl(false),
            'no_pets': new FormControl(false),

            'surplus': new FormControl(0.00),
            'template': new FormControl('ENGLISH', Validators.required),
            'note': new FormControl(this.note),
            'will_renew': new FormControl(false, Validators.required),
            'companies_id': new FormControl(null, Validators.required),
            'contract_no': new FormControl('', Validators.required),
            'mi_x': new FormControl(''),
            'payment_comments': new FormControl(''),
            'signed_with_owner': new FormControl(true, Validators.required),

            // property
            'inline_address': new FormControl(''),
            'total_surface': new FormControl(''),
            'bedroom': new FormControl(''),
            'bathroom': new FormControl(''),
            'parking': new FormControl(''),
            'terrace': new FormControl(0),
            'number_parking_spaces': new FormControl(''),
            'basement_assigned_parking': new FormControl(''),
            'name_administration_contact': new FormControl(''),
            'phone_administration_contact': new FormControl(''),
            'email_administration_contact': new FormControl(''),
            'name_lobby_contact': new FormControl(''),
            'phone_lobby_contact': new FormControl(''),
            'furnished': new FormControl(''),
            'property_number': new FormControl(''),
            'includes_internet': new FormControl(''),

            // client
            'rfc': new FormControl(''),
            'fiscal_regimen': new FormControl(''),
            'use_cfdi': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'phone': new FormControl(''),
        });

        this.totalInitialOnetimeExpense();
    }

    updateDto() {
        this.contract = new ContractModel();

        this.contract.lease_start_date = this._addNewContractForm.get('lease_start_date').value;
        this.contract.lease_end_date = this._addNewContractForm.get('lease_end_date').value;
        this.contract.status = this._addNewContractForm.get('status').value;
        this.contract.rental_price = this._addNewContractForm.get('rental_price').value ?? 0.00;
        this.contract.internet = this._addNewContractForm.get('internet').value ?? 0.00;
        this.contract.payment_term = this._addNewContractForm.get('payment_term').value;

        this.contract.customers_id = this._addNewContractForm.get('customers_id').value;
        this.contract.properties_id = this._addNewContractForm.get('properties_id').value;
        this.contract.types_leases_id = this._addNewContractForm.get('types_leases_id').value;
        this.contract.payment_formats_id = this._addNewContractForm.get('payment_formats_id').value;

        this.contract.legal_policy = this._addNewContractForm.get('legal_policy').value ?? 0.00;
        this.contract.percent = parseInt(this._addNewContractForm.get('percent').value);
        this.contract.total_initial_onetime_expense = this._addNewContractForm.get('total_initial_onetime_expense').value;
        this.contract.guarantee_deposit = this._addNewContractForm.get('guarantee_deposit').value ?? 0.00;
        this.contract.guarantee_deposit_proprietary = this._addNewContractForm.get('guarantee_deposit_proprietary').value ?? 0.00;
        this.contract.include_first_payment_receipt = this._addNewContractForm.get('include_first_payment_receipt').value;

        this.contract.total_services_products = this._totals[0]['total_services_products'];
        this.contract.total_monthly_expense = this._totals[0]['total_monthly_expense'];
        this.contract.subtotal_monthly_expense_without_tax = this._totals[0]['subtotal_monthly_expense_without_tax'];
        this.contract.total_tax = this._totals[0]['total_tax'];
        this.contract.total_final_expense = this._totals[0]['total_final_expense'];

        this.contract.fee = this._totals[0]['fee'];
        this.contract.fee_onetime = this.feeOnetime;

        this.contract.url_file = this.urls.join(',');
        this.contract.products = this._products;

        this.contract.iva = this._addNewContractForm.get('iva').value;
        this.contract.status = this._addNewContractForm.get('status').value;

        this.contract.guarantee_deposit_percent = parseInt(this._addNewContractForm.get('guarantee_deposit_percent').value);
        this.contract.total_guarantee_deposit = this._addNewContractForm.get('total_guarantee_deposit').value;
        this.contract.total_guarantee_deposit_proprietary = this._addNewContractForm.get('total_guarantee_deposit_proprietary').value;
        this.contract.guarantee_deposit_proprietary_fee = this.guaranteeDepositProprietaryFee;
        this.contract.guarantee_deposit_fee = this.guaranteeDepositFee;
        this.contract.surplus = this._addNewContractForm.get('surplus').value;
        this.contract.note = this._addNewContractForm.get('note').value;
        this.contract.template = this._addNewContractForm.get('template').value;
        this.contract.will_renew = this._addNewContractForm.get('will_renew').value;
        this.contract.companies_id = this._addNewContractForm.get('companies_id').value;

        this.contract.rental_price_vat_included = this._totals[0]['total_monthly_expense'];
        this.contract.guarantee_deposit_vat_included = this._addNewContractForm.get('total_guarantee_deposit').value;
        this.contract.guarantee_deposit_proprietary_vat_included = this._addNewContractForm.get('total_guarantee_deposit_proprietary').value;
        this.contract.legal_policy_vat_included = this._addNewContractForm.get('total_initial_onetime_expense').value;

        this.contract.contract_no = this._addNewContractForm.get('contract_no').value;
        this.contract.payment_comments = this._addNewContractForm.get('payment_comments').value;
        this.contract.signed_with_owner = this._addNewContractForm.get('signed_with_owner').value;
        this.contract.mi_x = this._addNewContractForm.get('mi_x').value;

        const percent = this._sanitizeInputValue(this._addNewContractForm.get('percent').value);
        const totalMonthlyExpense = parseFloat(this._totals[0]['total_monthly_expense']);

        // Sign Lease Agreement - Month 1
        var paymentLeaseAgreementMonthOne = totalMonthlyExpense + parseFloat(this._addNewContractForm.get('total_guarantee_deposit').value) + parseFloat(this._addNewContractForm.get('total_guarantee_deposit_proprietary').value) + parseFloat(this._addNewContractForm.get('total_initial_onetime_expense').value);
        paymentLeaseAgreementMonthOne = parseFloat(paymentLeaseAgreementMonthOne.toFixed(2));

        var partMonthOne = (percent * paymentLeaseAgreementMonthOne) / 100;
        this.contract.payment_lease_agreement_month_one = parseFloat(partMonthOne.toFixed(2));

        // Each Month
        var partEachMonth = (percent * totalMonthlyExpense) / 100;
        this.contract.payment_lease_agreement_each_month = parseFloat(partEachMonth.toFixed(2));
    }

    updateForm() {
        this._addNewContractForm.patchValue({});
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

    getAllTypesLeaseBySearch(event) {
        this._loadingTypesLease = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(contractsActions.getTypesLeaseBySearch({ params: params }));
    }

    getAllCustomers(event) {
        this._loadingCustomer = true;
        const params = {
            search: event.term
        }
        this._store.dispatch(customersActions.getAllCustomersBySearch({ params: params }));
    }

    onChangeCustomer(event) {
        if (!event) {
            this._customer = null;
            this._addNewContractForm.get('rfc').setValue('');
            this._addNewContractForm.get('fiscal_regimen').setValue('');
            this._addNewContractForm.get('use_cfdi').setValue('');
            this._addNewContractForm.get('email').setValue('');
            this._addNewContractForm.get('cellphone').setValue('');
            this._addNewContractForm.get('phone').setValue('');
            return;
        }

        this._customer = this._customers.find(function (customer) {
            return customer.id === event;
        });

        this._addNewContractForm.get('rfc').setValue(this._customer.rfc);
        this._addNewContractForm.get('fiscal_regimen').setValue(this._customer.fiscal_regimen.description);
        this._addNewContractForm.get('use_cfdi').setValue(this._customer.use_cfdi.description);
        this._addNewContractForm.get('email').setValue(this._customer.email);
        this._addNewContractForm.get('cellphone').setValue(this._customer.cellphone);
        this._addNewContractForm.get('phone').setValue(this._customer.phone);
    }

    addItem(newEven: boolean) {
    }

    onChange(event: any) {
        this.totalInitialOnetimeExpense()
    }

    onChangePercent(event: any) {
        if (!event) {
            return;
        }

        this.totalInitialOnetimeExpense()
    }

    private _sanitizeInputValue(value: any): number {
        if (value == undefined || value == null) {
            return 0;
        }

        return Number(value);
    }

    totalInitialOnetimeExpense(): void {
        const legalPolicy = this._sanitizeInputValue(this._addNewContractForm.get('legal_policy').value);
        this._addNewContractForm.get('legal_policy').setValue(legalPolicy);

        const percent = this._sanitizeInputValue(this._addNewContractForm.get('percent').value);
        this._addNewContractForm.get('percent').setValue(percent);

        // Calcule part of percent: total = part + legal policy
        const part = (percent * legalPolicy) / 100;
        const totalInitialOnetimeExpense = part + legalPolicy;
        this.feeOnetime = part;

        // IVA
        this.ivaLegalPolicy = parseFloat(totalInitialOnetimeExpense.toFixed(2)) * IvaConstants.IVA_MEXICO;
        this.ivaLegalPolicy = parseFloat(this.ivaLegalPolicy.toFixed(2));
        var legalPolicyVatIncluded = parseFloat(totalInitialOnetimeExpense.toFixed(2)) + parseFloat(this.ivaLegalPolicy.toFixed(2));

        this._addNewContractForm.get('total_initial_onetime_expense').setValue(parseFloat(legalPolicyVatIncluded.toFixed(2)));
    }

    onChangePrperty(event) {
        if (!event) {
            this._property = null;
            this._addNewContractForm.get('inline_address').setValue('');
            this._addNewContractForm.get('total_surface').setValue('');
            this._addNewContractForm.get('bedroom').setValue('');
            this._addNewContractForm.get('bathroom').setValue('');
            this._addNewContractForm.get('parking').setValue('');

            this._addNewContractForm.get('terrace').setValue('');
            this._addNewContractForm.get('property_number').setValue('');
            this._addNewContractForm.get('number_parking_spaces').setValue('');
            this._addNewContractForm.get('basement_assigned_parking').setValue('');
            this._addNewContractForm.get('name_administration_contact').setValue('');
            this._addNewContractForm.get('phone_administration_contact').setValue('');
            this._addNewContractForm.get('email_administration_contact').setValue('');
            this._addNewContractForm.get('name_lobby_contact').setValue('');
            this._addNewContractForm.get('phone_lobby_contact').setValue('');
            this._addNewContractForm.get('furnished').setValue('');
            this._addNewContractForm.get('includes_internet').setValue('');

            this._addNewContractForm.get('elevators').setValue('');
            this._addNewContractForm.get('integral_kitchen').setValue('');
            this._addNewContractForm.get('security').setValue(this._property.security);
            this._addNewContractForm.get('playground_area').setValue('');
            this._addNewContractForm.get('gym').setValue('');
            this._addNewContractForm.get('party_room').setValue('');
            this._addNewContractForm.get('multi_purpose_room').setValue('');
            this._addNewContractForm.get('swimming_pool').setValue('');
            this._addNewContractForm.get('no_pets').setValue('');

            this._addNewContractForm.get('maintenance_price').setValue('');

            return;
        }

        this._property = this.properties.find(function (property) {
            return property.id == event;
        });

        this._addNewContractForm.get('inline_address').setValue(this._property.inline_address);
        this._addNewContractForm.get('total_surface').setValue(this._property.total_surface);
        this._addNewContractForm.get('bedroom').setValue(this._property.bedroom);
        this._addNewContractForm.get('bathroom').setValue(this._property.bathroom);
        this._addNewContractForm.get('parking').setValue(this._property.parking);

        this._addNewContractForm.get('terrace').setValue(this._property.terrace);
        this._addNewContractForm.get('property_number').setValue(this._property.property_number);
        this._addNewContractForm.get('number_parking_spaces').setValue(this._property.number_parking_spaces);
        this._addNewContractForm.get('basement_assigned_parking').setValue(this._property.basement_assigned_parking);
        this._addNewContractForm.get('name_administration_contact').setValue(this._property.name_administration_contact);
        this._addNewContractForm.get('phone_administration_contact').setValue(this._property.phone_administration_contact);
        this._addNewContractForm.get('email_administration_contact').setValue(this._property.email_administration_contact);
        this._addNewContractForm.get('name_lobby_contact').setValue(this._property.name_lobby_contact);
        this._addNewContractForm.get('phone_lobby_contact').setValue(this._property.phone_lobby_contact);
        this._addNewContractForm.get('furnished').setValue(this._property.furnished ? 'Sí' : 'No');
        this._addNewContractForm.get('includes_internet').setValue(this._property.furnished ? 'Sí' : 'No');

        this._addNewContractForm.get('elevators').setValue(this._property.elevators);
        this._addNewContractForm.get('integral_kitchen').setValue(this._property.integral_kitchen);
        this._addNewContractForm.get('security').setValue(this._property.security);
        this._addNewContractForm.get('playground_area').setValue(this._property.playground_area);
        this._addNewContractForm.get('gym').setValue(this._property.gym);
        this._addNewContractForm.get('party_room').setValue(this._property.party_room);
        this._addNewContractForm.get('multi_purpose_room').setValue(this._property.multi_purpose_room);
        this._addNewContractForm.get('swimming_pool').setValue(this._property.swimming_pool);
        this._addNewContractForm.get('no_pets').setValue(this._property.no_pets);

        this._addNewContractForm.get('maintenance_price').setValue(this._property.maintenance_price == 'INCLUDING' ? 'Incluido' : 'No incluido');
    }

    onChangeRentalPrice(event: any) {
        const val = event.target.value;
    }

    onChangeInternet(event: any) {
        const val = event.target.value;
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
        for (let i = 0; i < files.length; i++) {
            let file = files[i];
            const fileName = file.name;

            const sizeByte = file.size * 1;
            const result = sizeByte / 1024;
            const sizeKiloByte = parseInt(result + '', 10);

            const maxSizeKB = 10 * 1024; // 10MB en KB

            if (sizeKiloByte > maxSizeKB) {
                Swal.fire(
                    this._messageService.BuildError(
                        `El tamaño supera el máximo requerido (${maxSizeKB / 1024}MB)`,
                        'Oops...'
                    )
                );
                return;
            }

            data.append(`files[${i}]`, file);
        }

        data.append("model", 'Contract');

        this._store.dispatch(generalActions.fileUploadMultiple({ params: data }));
    }

    activatingFile(fileInput: HTMLInputElement) {
        fileInput.click();
    }

    onResetFile() {
        this.files = [];
        this.urls = [];
        this.urlsComplete = [];
        this._progress = 0;
        this._uploadError = false;
    }

    previewFile(url: string) {
        this.selectedFile = url;
    }

    downloadPdf(url: string, name: string) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = name || 'documento.pdf';
        link.click();
    }

    guaranteeDepositProprietary(): void {
        const guaranteeDepositProprietary = this._sanitizeInputValue(this._addNewContractForm.get('guarantee_deposit_proprietary').value);
        this._addNewContractForm.get('guarantee_deposit_proprietary').setValue(guaranteeDepositProprietary);

        const percent = this._sanitizeInputValue(this._addNewContractForm.get('guarantee_deposit_percent').value);
        this._addNewContractForm.get('guarantee_deposit_percent').setValue(percent);

        // Calcule part of percent
        const part = (percent * guaranteeDepositProprietary) / 100;
        const result = part + guaranteeDepositProprietary;
        this.guaranteeDepositProprietaryFee = part;

        // IVA
        const iva = parseFloat(result.toFixed(2)) * IvaConstants.IVA_MEXICO;
        var guaranteeDepositProprietaryVatIncluded = parseFloat(result.toFixed(2)) + parseFloat(iva.toFixed(2));

        this._addNewContractForm.get('total_guarantee_deposit_proprietary').setValue(parseFloat(guaranteeDepositProprietaryVatIncluded.toFixed(2)));
    }

    guaranteeDeposit(): void {
        const guaranteeDeposit = this._sanitizeInputValue(this._addNewContractForm.get('guarantee_deposit').value);
        this._addNewContractForm.get('guarantee_deposit').setValue(guaranteeDeposit);

        const percent = this._sanitizeInputValue(this._addNewContractForm.get('guarantee_deposit_percent').value);
        this._addNewContractForm.get('guarantee_deposit_percent').setValue(percent);

        // Calcule part of percent
        const part = (percent * guaranteeDeposit) / 100;
        const result = part + guaranteeDeposit;
        this.guaranteeDepositFee = part;

        // IVA
        const iva = parseFloat(result.toFixed(2)) * IvaConstants.IVA_MEXICO;
        var guaranteeDepositVatIncluded = parseFloat(result.toFixed(2)) + parseFloat(iva.toFixed(2));

        this._addNewContractForm.get('total_guarantee_deposit').setValue(parseFloat(guaranteeDepositVatIncluded.toFixed(2)));
    }

    onChangeGuaranteeDepositMagnome(event: any) {
        this.guaranteeDeposit();
    }

    onChangeGuaranteeDepositProprietary(event: any) {
        this.guaranteeDepositProprietary();
    }

    onChangeGuaranteeDepositPercent(event: any) {
        if (!event) {
            return;
        }
        this.guaranteeDeposit();
        this.guaranteeDepositProprietary();
    }
}
