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

import * as contractsActions from '../../redux/contracts.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { UseCFDIModel } from '../../../common/models/use-cfdi.model';
import { MessageService } from '../../../common/services/message.service';
import { ContractModel } from '../../models/contract.model';
import { repeaterAnimation } from '../../../common/animations/form-repeater.animation';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import { ProprietaryModel } from 'app/main/proprietors/models/proprietary.model';
import { PropertyModel } from 'app/main/properties/models/property.model';
import { CustomerModel } from 'app/main/customers/models/customer.model';
import { PaymentFormatModel } from 'app/main/common/models/payment-format.model';
import { PaymentMethodModel } from 'app/main/common/models/payment-method.model';
import * as customersActions from '../../../customers/redux/customers.actions';
import * as propertiesActions from '../../../properties/redux/properties.actions';
import * as generalActions from 'app/main/common/redux/general.actions';
import { HttpEventType } from '@angular/common/http';
import * as IvaConstants from '../../../common/utils/iva.const';
import { FileModel } from 'app/main/common/models/file.model';

@Component({
    selector: 'app-contracts-update',
    templateUrl: './contracts-update.component.html',
    styleUrls: ['./contracts-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class ContractsUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    MAX_SIZE_MB: number = 200; // MB
    MAX_COUNT_FILE: number = 20;

    contract: ContractModel;
    _updateContractForm: FormGroup;
    _submitted = false;

    _use_cfdis: UseCFDIModel[];

    public contracts: any[] = [];

    private _subscription = new Subscription();

    _area = 52;

    _loadingProprietary = false;
    proprietors: ProprietaryModel[];
    _proprietary: ProprietaryModel;

    _loadingTypescontract = false;
    typescontract: any[];
    _typecontract: any;

    // Decorator
    @ViewChild(DatatableComponent) table: DatatableComponent;

    _loadingProperty = false;
    properties: PropertyModel[];
    _property: PropertyModel;

    _loadingTypesLease = false;
    typesLease: any[];
    _typeLease: any;

    _products: any[] = [];
    _loadingProduct: boolean;

    productIds: number[] = [];

    _totals: any[] = [{
        total_services_products: 0.00,
        fee: 0.00,
        subtotal_monthly_expense_without_tax: 0.00,
        total_tax: 0.00,
        total_monthly_expense: 0.00,
        total_final_expense: 0.00
    }];

    maintenancePrice =
        [{ id: 'INCLUDING', name: 'Incluido' },
        { id: 'NOT_INCLUDED', name: 'No incluido' },
        ];

    singlePercent =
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

    includeReceiptPayment =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    use_custom_folio =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    signed_with_owner =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    status =
        [{ id: 'FINALIZED', name: 'Finalizado' },
        { id: 'ACTIVE', name: 'Activo' },
        { id: 'CANCELED', name: 'Cancelado' }
        ];

    will_renew =
        [{ id: true, name: 'Sí' },
        { id: false, name: 'No' },
        ];

    fee =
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

    _loadingCustomer = false;
    _customers: CustomerModel[];
    _customer: CustomerModel;
    customer: CustomerModel = new CustomerModel();

    _payment_methods: PaymentMethodModel[];
    _payment_formats: PaymentFormatModel[];
    types_template: any[];
    note: string;
    companies: any[];

    files: any[] = [];
    anyFiles: FileModel[] = [];
    fileDto: FileModel;
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    feeOnetime: number = 0.00;
    guaranteeDepositFee: number = 0.00;
    guaranteeDepositProprietaryFee: number = 0.00;

    ivaLegalPolicy: number = 0.00;

    htmlContent = '';
    selectedFile: string | null = null;

    autoplay: boolean = false;
    controlsVideo: boolean = true;
    loop: boolean = false;
    loadingSaving: boolean = false;
    loadingPdf: boolean = false;

    constructor(private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _router: Router,
        private _modalService: NgbModal,
        private _dateFormatPipe: DateFormatPipe) {

        this.contract = new ContractModel();
        this.getAllPropertiesBySearch = debounce(this.getAllPropertiesBySearch, 500);
        this.getAllTypesLeaseBySearch = debounce(this.getAllTypesLeaseBySearch, 500);
        this.getAllCustomers = debounce(this.getAllCustomers, 500);
    }

    ngOnInit(): void {
        this.getAllPropertiesBySearch("");
        this.getAllTypesLeaseBySearch("");

        this.listeningActions();
        this.initializeForm();
    }

    ngAfterViewInit() {
        setTimeout(() => {

            if (this.contract.customer) {
                this._customers = [this.contract.customer];
                this._updateContractForm.get('customers_id').setValue(this.contract.customers_id);

                if (this.contract.customers_id) {
                    this.onChangeCustomer(this.contract.customers_id);
                }
            }

            if (this.contract.property) {
                this.properties = [this.contract.property];
                this._updateContractForm.get('properties_id').setValue(this.contract.properties_id);

                if (this.contract.properties_id) {
                    this.onChangePrperty(this.contract.properties_id);
                }
            }

            if (this.contract.typesLease) {
                this.properties = [this.contract.typesLease];
                this._updateContractForm.get('types_leases_id').setValue(this.contract.types_leases_id);
            }

            if (this._payment_formats.length > 0) {
                this._updateContractForm.get('payment_formats_id').setValue(this.contract.payment_formats_id);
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

        if (this._updateContractForm.invalid) {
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
        };

        if (existProductNotSelect) {
            Swal.fire(this._messageService.BuildError('Seleccione un producto'));
            return;
        }

        let id = this.contract.id;
        this.contract = new ContractModel();

        this.contract.id = id;
        this.contract.lease_start_date = this._updateContractForm.get('lease_start_date').value;
        this.contract.lease_end_date = this._updateContractForm.get('lease_end_date').value;
        this.contract.status = this._updateContractForm.get('status').value;
        this.contract.rental_price = this._updateContractForm.get('rental_price').value ?? 0.00;
        this.contract.internet = this._updateContractForm.get('internet').value ?? 0.00;
        this.contract.payment_term = this._updateContractForm.get('payment_term').value;

        this.contract.customers_id = this._updateContractForm.get('customers_id').value;
        this.contract.properties_id = this._updateContractForm.get('properties_id').value;
        this.contract.types_leases_id = this._updateContractForm.get('types_leases_id').value;
        this.contract.payment_formats_id = this._updateContractForm.get('payment_formats_id').value;

        this.contract.legal_policy = this._updateContractForm.get('legal_policy').value ?? 0.00;
        this.contract.percent = this._updateContractForm.get('percent').value;
        this.contract.total_initial_onetime_expense = this._updateContractForm.get('total_initial_onetime_expense').value;
        this.contract.guarantee_deposit = this._updateContractForm.get('guarantee_deposit').value ?? 0.00;
        this.contract.guarantee_deposit_proprietary = this._updateContractForm.get('guarantee_deposit_proprietary').value ?? 0.00;
        this.contract.include_first_payment_receipt = this._updateContractForm.get('include_first_payment_receipt').value;

        this.contract.total_services_products = this._totals[0]['total_services_products'];
        this.contract.total_monthly_expense = this._totals[0]['total_monthly_expense'];
        this.contract.subtotal_monthly_expense_without_tax = this._totals[0]['subtotal_monthly_expense_without_tax'];
        this.contract.total_tax = this._totals[0]['total_tax'];
        this.contract.total_final_expense = this._totals[0]['total_final_expense'];

        this.contract.fee = this._totals[0]['fee'];
        this.contract.fee_onetime = this.feeOnetime;

        this.contract.products = this._products;

        this.contract.iva = this._updateContractForm.get('iva').value;
        this.contract.status = this._updateContractForm.get('status').value;

        this.contract.guarantee_deposit_percent = parseInt(this._updateContractForm.get('guarantee_deposit_percent').value);
        this.contract.total_guarantee_deposit = this._updateContractForm.get('total_guarantee_deposit').value;
        this.contract.total_guarantee_deposit_proprietary = this._updateContractForm.get('total_guarantee_deposit_proprietary').value;
        this.contract.guarantee_deposit_proprietary_fee = this.guaranteeDepositProprietaryFee;
        this.contract.guarantee_deposit_fee = this.guaranteeDepositFee;
        this.contract.surplus = this._updateContractForm.get('surplus').value;
        this.contract.note = this._updateContractForm.get('note').value;
        this.contract.template = this._updateContractForm.get('template').value;
        this.contract.will_renew = this._updateContractForm.get('will_renew').value;
        this.contract.companies_id = this._updateContractForm.get('companies_id').value;

        this.contract.rental_price_vat_included = this._totals[0]['total_monthly_expense'];
        this.contract.guarantee_deposit_vat_included = this._updateContractForm.get('total_guarantee_deposit').value;
        this.contract.guarantee_deposit_proprietary_vat_included = this._updateContractForm.get('total_guarantee_deposit_proprietary').value;
        this.contract.legal_policy_vat_included = this._updateContractForm.get('total_initial_onetime_expense').value;

        this.contract.use_custom_folio = this._updateContractForm.get('use_custom_folio').value;
        this.contract.custom_folio = this._updateContractForm.get('custom_folio').value;
        this.contract.contract_no = this._updateContractForm.get('contract_no').value;
        this.contract.payment_comments = this._updateContractForm.get('payment_comments').value;
        this.contract.signed_with_owner = this._updateContractForm.get('signed_with_owner').value;
        this.contract.mi_x = this._updateContractForm.get('mi_x').value;
        this.contract.any_files = this.anyFiles;

        const percent = this._sanitizeInputValue(this._updateContractForm.get('percent').value);
        const totalMonthlyExpense = parseFloat(this._totals[0]['total_monthly_expense']);

        // Sign Lease Agreement - Month 1
        var paymentLeaseAgreementMonthOne = totalMonthlyExpense + parseFloat(this._updateContractForm.get('total_guarantee_deposit').value) + parseFloat(this._updateContractForm.get('total_guarantee_deposit_proprietary').value) + parseFloat(this._updateContractForm.get('total_initial_onetime_expense').value);
        paymentLeaseAgreementMonthOne = parseFloat(paymentLeaseAgreementMonthOne.toFixed(2));

        var partMonthOne = (percent * paymentLeaseAgreementMonthOne) / 100;
        this.contract.payment_lease_agreement_month_one = parseFloat(partMonthOne.toFixed(2));

        // Each Month
        var partEachMonth = (percent * totalMonthlyExpense) / 100;
        this.contract.payment_lease_agreement_each_month = parseFloat(partEachMonth.toFixed(2));

        this.loadingSaving = true;

        this._store.dispatch(contractsActions.updateContract({ params: this.contract }));
    }

    onClose() {
        this._router.navigate(['/contracts/index']).then();
    }

    get controls() {
        return this._updateContractForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this.contract = state.contractsStore.contract;
                    this._payment_methods = state.auth.payment_methods;
                    this._payment_formats = state.auth.payment_formats;
                    this.types_template = state.auth.type_template;
                    this.note = state.auth.note;
                    this.companies = state.auth.companies;

                    this.MAX_SIZE_MB = state.auth.info_file[0].max_sum_size_file_mb
                    this.MAX_COUNT_FILE = state.auth.info_file[2].max_count_file
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.updateContractComplete))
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
                .pipe(ofType(contractsActions.getContractPdfComplete))
                .subscribe((pdfBlob: any) => {
                    const downloadUrl = window.URL.createObjectURL(pdfBlob.data);
                    const link = document.createElement('a');
                    link.href = downloadUrl;
                    link.download = `Anexo ${this.contract.folio}.pdf`;
                    link.click();

                    window.URL.revokeObjectURL(downloadUrl);

                    this.loadingPdf = false;
                },
                    (error) => {
                        console.error('Error al descargar el PDF:', error);
                        this.loadingPdf = false;
                    })
        );
    }

    initializeForm(): void {
        const start = this._dateFormatPipe.transform(this.contract.lease_start_date, 'yyyy-MM-dd');
        const end = this._dateFormatPipe.transform(this.contract.lease_end_date, 'yyyy-MM-dd');

        this._updateContractForm = new FormGroup({
            'lease_start_date': new FormControl(start, Validators.required),
            'lease_end_date': new FormControl(end),
            'status': new FormControl(this.contract.status),
            'maintenance_price': new FormControl(this.contract.maintenance_price),
            'rental_price': new FormControl(this.contract.rental_price, Validators.required),
            'internet': new FormControl(this.contract.internet, Validators.required),
            'payment_term': new FormControl(this.contract.payment_term, Validators.required),

            'customers_id': new FormControl(this.contract.customers_id, Validators.required),
            'properties_id': new FormControl(this.contract.properties_id, Validators.required),
            'types_leases_id': new FormControl(this.contract.types_leases_id, Validators.required),
            'payment_formats_id': new FormControl(this.contract.payment_formats_id, Validators.required),

            'legal_policy': new FormControl(this.contract.legal_policy),
            'percent': new FormControl(parseInt(this.contract.percent.toString()), Validators.required),
            'total_initial_onetime_expense': new FormControl(this.contract.total_initial_onetime_expense),
            'guarantee_deposit': new FormControl(this.contract.guarantee_deposit),
            'guarantee_deposit_proprietary': new FormControl(this.contract.guarantee_deposit_proprietary),
            'include_first_payment_receipt': new FormControl(this.contract.include_first_payment_receipt, Validators.required),
            'total_guarantee_deposit': new FormControl(this.contract.total_guarantee_deposit),
            'total_guarantee_deposit_proprietary': new FormControl(this.contract.total_guarantee_deposit_proprietary),
            'guarantee_deposit_percent': new FormControl(this.contract.guarantee_deposit_percent, Validators.required),
            'iva': new FormControl(this.contract.iva),

            // new fields
            'elevators': new FormControl(this.contract.property?.elevators),
            'integral_kitchen': new FormControl(this.contract.property?.integral_kitchen),
            'security': new FormControl(this.contract.property?.security),
            'playground_area': new FormControl(this.contract.property?.playground_area),
            'gym': new FormControl(this.contract.property?.gym),
            'party_room': new FormControl(this.contract.property?.party_room),
            'multi_purpose_room': new FormControl(this.contract.property?.multi_purpose_room),
            'swimming_pool': new FormControl(this.contract.property?.swimming_pool),
            'no_pets': new FormControl(this.contract.property?.no_pets),

            'surplus': new FormControl(this.contract.surplus),
            'template': new FormControl(this.contract.template, Validators.required),
            'note': new FormControl(this.contract.note),
            'will_renew': new FormControl(this.contract.will_renew, Validators.required),
            'companies_id': new FormControl(this.contract.companies_id, Validators.required),
            'contract_no': new FormControl(this.contract.contract_no, Validators.required),
            'mi_x': new FormControl(this.contract.mi_x),
            'use_custom_folio': new FormControl(this.contract.use_custom_folio),
            'custom_folio': new FormControl(this.contract.custom_folio),
            'payment_comments': new FormControl(this.contract.payment_comments),
            'signed_with_owner': new FormControl(this.contract.signed_with_owner, Validators.required),

            // property
            'inline_address': new FormControl(''),
            'total_surface': new FormControl(''),
            'bedroom': new FormControl(''),
            'bathroom': new FormControl(''),
            'parking': new FormControl(''),
            'terrace': new FormControl(0),
            'number_parking_spaces': new FormControl(''),
            'basement_assigned_parking': new FormControl(''),
            'furnished': new FormControl(''),
            'property_number': new FormControl(''),
            'includes_internet': new FormControl(''),

            'name_administration_contact': new FormControl(''),
            'phone_administration_contact': new FormControl(''),
            'email_administration_contact': new FormControl(''),
            'name_lobby_contact': new FormControl(''),
            'phone_lobby_contact': new FormControl(''),

            // client
            'rfc': new FormControl(''),
            'fiscal_regimen': new FormControl(''),
            'use_cfdi': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'phone': new FormControl('')
        });

        this.totalInitialOnetimeExpense();

        this.contract.products.forEach(product => {
            const row = {
                product_id: product.products_id,
                price: parseFloat(product.price),
                amount: parseInt(product.amount),
                tax: parseFloat(product.tax),
                total: parseFloat(product.total),
                url_complete: product.product.url_complete,
                description: product.product.description
            };

            this._products.push(row);
        });

        this._totals[0].total_services_products = parseFloat(this.contract.total_services_products.toString());
        this._totals[0].fee = parseFloat(this.contract.fee.toString()),
            this._totals[0].subtotal_monthly_expense_without_tax = parseFloat(this.contract.subtotal_monthly_expense_without_tax.toString());
        this._totals[0].total_tax = parseFloat(this.contract.total_tax.toString());
        this._totals[0].total_monthly_expense = parseFloat(this.contract.total_monthly_expense.toString());
        this._totals[0].total_final_expense = parseFloat(this.contract.total_final_expense.toString());

        this.productIds = this._products.map((item) => item.product_id);

        this.anyFiles = JSON.parse(JSON.stringify(this.contract.any_files));
    }

    updateDto() {
        this.contract = Object.assign(this.contract, this._updateContractForm.value);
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
            this._updateContractForm.get('rfc').setValue('');
            this._updateContractForm.get('fiscal_regimen').setValue('');
            this._updateContractForm.get('use_cfdi').setValue('');
            this._updateContractForm.get('email').setValue('');
            this._updateContractForm.get('cellphone').setValue('');
            this._updateContractForm.get('phone').setValue('');
            return;
        }

        this._customer = this._customers.find(function (customer) {
            return customer.id === event;
        });

        this._updateContractForm.get('rfc').setValue(this._customer.rfc);
        this._updateContractForm.get('fiscal_regimen').setValue(this._customer.fiscal_regimen.description);
        this._updateContractForm.get('use_cfdi').setValue(this._customer.use_cfdi.description);
        this._updateContractForm.get('email').setValue(this._customer.email);
        this._updateContractForm.get('cellphone').setValue(this._customer.cellphone);
        this._updateContractForm.get('phone').setValue(this._customer.phone);
    }

    onChangePrperty(event) {
        if (!event) {
            this._property = null;
            this._updateContractForm.get('inline_address').setValue('');
            this._updateContractForm.get('total_surface').setValue('');
            this._updateContractForm.get('bedroom').setValue('');
            this._updateContractForm.get('bathroom').setValue('');
            this._updateContractForm.get('parking').setValue('');

            this._updateContractForm.get('terrace').setValue('');
            this._updateContractForm.get('property_number').setValue('');
            this._updateContractForm.get('number_parking_spaces').setValue('');
            this._updateContractForm.get('basement_assigned_parking').setValue('');
            this._updateContractForm.get('name_administration_contact').setValue('');
            this._updateContractForm.get('phone_administration_contact').setValue('');
            this._updateContractForm.get('email_administration_contact').setValue('');
            this._updateContractForm.get('name_lobby_contact').setValue('');
            this._updateContractForm.get('phone_lobby_contact').setValue('');
            this._updateContractForm.get('furnished').setValue('');
            this._updateContractForm.get('includes_internet').setValue('');

            this._updateContractForm.get('elevators').setValue('');
            this._updateContractForm.get('integral_kitchen').setValue('');
            this._updateContractForm.get('security').setValue(this._property.security);
            this._updateContractForm.get('playground_area').setValue('');
            this._updateContractForm.get('gym').setValue('');
            this._updateContractForm.get('party_room').setValue('');
            this._updateContractForm.get('multi_purpose_room').setValue('');
            this._updateContractForm.get('swimming_pool').setValue('');
            this._updateContractForm.get('no_pets').setValue('');

            this._updateContractForm.get('maintenance_price').setValue('');

            return;
        }

        this._property = this.properties.find(function (property) {
            return property.id == event;
        });

        this._updateContractForm.get('inline_address').setValue(this._property.inline_address);
        this._updateContractForm.get('total_surface').setValue(this._property.total_surface);
        this._updateContractForm.get('bedroom').setValue(this._property.bedroom);
        this._updateContractForm.get('bathroom').setValue(this._property.bathroom);
        this._updateContractForm.get('parking').setValue(this._property.parking);

        this._updateContractForm.get('terrace').setValue(this._property.terrace);
        this._updateContractForm.get('property_number').setValue(this._property.property_number);
        this._updateContractForm.get('number_parking_spaces').setValue(this._property.number_parking_spaces);
        this._updateContractForm.get('basement_assigned_parking').setValue(this._property.basement_assigned_parking);
        this._updateContractForm.get('name_administration_contact').setValue(this._property.name_administration_contact);
        this._updateContractForm.get('phone_administration_contact').setValue(this._property.phone_administration_contact);
        this._updateContractForm.get('email_administration_contact').setValue(this._property.email_administration_contact);
        this._updateContractForm.get('name_lobby_contact').setValue(this._property.name_lobby_contact);
        this._updateContractForm.get('phone_lobby_contact').setValue(this._property.phone_lobby_contact);
        this._updateContractForm.get('furnished').setValue(this._property.furnished ? 'Sí' : 'No');
        this._updateContractForm.get('includes_internet').setValue(this._property.furnished ? 'Sí' : 'No');

        this._updateContractForm.get('elevators').setValue(this._property.elevators);
        this._updateContractForm.get('integral_kitchen').setValue(this._property.integral_kitchen);
        this._updateContractForm.get('security').setValue(this._property.security);
        this._updateContractForm.get('playground_area').setValue(this._property.playground_area);
        this._updateContractForm.get('gym').setValue(this._property.gym);
        this._updateContractForm.get('party_room').setValue(this._property.party_room);
        this._updateContractForm.get('multi_purpose_room').setValue(this._property.multi_purpose_room);
        this._updateContractForm.get('swimming_pool').setValue(this._property.swimming_pool);
        this._updateContractForm.get('no_pets').setValue(this._property.no_pets);

        this._updateContractForm.get('maintenance_price').setValue(this._property.maintenance_price == 'INCLUDING' ? 'Incluido' : 'No incluido');
    }

    totalInitialOnetimeExpense(): void {
        const legalPolicy = this._sanitizeInputValue(this._updateContractForm.get('legal_policy').value);
        this._updateContractForm.get('legal_policy').setValue(legalPolicy);

        const percent = this._sanitizeInputValue(this._updateContractForm.get('percent').value);
        this._updateContractForm.get('percent').setValue(percent);

        const part = (percent * legalPolicy) / 100;
        const totalInitialOnetimeExpense = part + legalPolicy;
        this.feeOnetime = part;

        this.ivaLegalPolicy = parseFloat(totalInitialOnetimeExpense.toFixed(2)) * IvaConstants.IVA_MEXICO;
        this.ivaLegalPolicy = parseFloat(this.ivaLegalPolicy.toFixed(2));
        var legalPolicyVatIncluded = parseFloat(totalInitialOnetimeExpense.toFixed(2)) + parseFloat(this.ivaLegalPolicy.toFixed(2));

        this._updateContractForm.get('total_initial_onetime_expense').setValue(parseFloat(legalPolicyVatIncluded.toFixed(2)));
    }

    onChangePercent(event: any) {
        if (!event) {
            return;
        }

        this.totalInitialOnetimeExpense()
    }

    private _sanitizeInputValue(value: any): number {
        if (value == undefined || value == null) {
            return 5;
        }

        return Number(value);
    }

    onChange(event: any) {
        this.totalInitialOnetimeExpense()
    }

    onChangeRentalPrice(event: any) {
        const val = event.target.value;
    }

    addItem(newEven: boolean) {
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

        data.append("model", 'Contract');
        data.append("folder_name", this.contract.folder_name);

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

    downloadPdf(url: string, name: string) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.download = name || 'documento.pdf';
        link.click();
    }

    onChangeInternet(event: any) {
        const val = event.target.value;
    }

    getContractPdf(contractId) {

        var params = {
            contractId: contractId,
            name: "Anexo"
        }

        this.loadingPdf = true;
        this._store.dispatch(contractsActions.getContractPdf({ params }));
    }

    guaranteeDepositProprietary(): void {
        const guaranteeDepositProprietary = this._sanitizeInputValue(this._updateContractForm.get('guarantee_deposit_proprietary').value);
        this._updateContractForm.get('guarantee_deposit_proprietary').setValue(guaranteeDepositProprietary);

        const percent = this._sanitizeInputValue(this._updateContractForm.get('guarantee_deposit_percent').value);
        this._updateContractForm.get('guarantee_deposit_percent').setValue(percent);

        const part = (percent * guaranteeDepositProprietary) / 100;
        const result = part + guaranteeDepositProprietary;
        this.guaranteeDepositProprietaryFee = part;

        const iva = parseFloat(result.toFixed(2)) * IvaConstants.IVA_MEXICO;
        var guaranteeDepositProprietaryVatIncluded = parseFloat(result.toFixed(2)) + parseFloat(iva.toFixed(2));

        this._updateContractForm.get('total_guarantee_deposit_proprietary').setValue(parseFloat(guaranteeDepositProprietaryVatIncluded.toFixed(2)));
    }

    guaranteeDeposit(): void {
        const guaranteeDeposit = this._sanitizeInputValue(this._updateContractForm.get('guarantee_deposit').value);
        this._updateContractForm.get('guarantee_deposit').setValue(guaranteeDeposit);

        const percent = this._sanitizeInputValue(this._updateContractForm.get('guarantee_deposit_percent').value);
        this._updateContractForm.get('guarantee_deposit_percent').setValue(percent);

        const part = (percent * guaranteeDeposit) / 100;
        const result = part + guaranteeDeposit;
        this.guaranteeDepositFee = part;

        const iva = parseFloat(result.toFixed(2)) * IvaConstants.IVA_MEXICO;
        var guaranteeDepositVatIncluded = parseFloat(result.toFixed(2)) + parseFloat(iva.toFixed(2));

        this._updateContractForm.get('total_guarantee_deposit').setValue(parseFloat(guaranteeDepositVatIncluded.toFixed(2)));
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
