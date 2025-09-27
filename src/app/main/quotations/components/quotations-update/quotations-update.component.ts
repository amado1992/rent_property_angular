import {Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {Store} from '@ngrx/store';
import Swal from 'sweetalert2';

import {QuotationModel} from '../../models/quotation.model';
import {AppState} from '../../../common/redux/general.reducers';
import * as quotationsActions from '../../redux/quotations.actions';
import {CustomerModel} from '../../../customers/models/customer.model';
import {MessageService} from '../../../common/services/message.service';
import * as customersActions from '../../../customers/redux/customers.actions';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';
import {BranchOfficeModel} from '../../../branch-offices/models/branch-office.model';
import { CustomersNewInModalComponent } from 'app/main/customers/components/customers-new-in-modal/customers-new-in-modal.component';

@Component({
    selector: 'app-quotations-update',
    templateUrl: './quotations-update.component.html',
    styleUrls: ['./quotations-update.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class QuotationsUpdateComponent implements OnInit, OnDestroy {

    quotation: QuotationModel;
    _updateQuotationForm: FormGroup;
    _submitted = false;

    _branch_offices: BranchOfficeModel[];

    _customers: CustomerModel[];
    _loadingCustomer = false;
    _area = 0;
    _contacts = [];

    _products: any[] = [];
    _totals: any[] = [];

    _permissions = {
        'create': 'customer.customers.create'
    };

    private _subscription = new Subscription();

    constructor(private _store: Store<AppState>,
                private _actions$: Actions,
                private _modalService: NgbModal,
                private _messageService: MessageService,
                private _dateFormatPipe: DateFormatPipe,
                private _router: Router) {
        this.getAllCustomers();
    }

    ngOnInit(): void {
        this.listeningActions();
        this.initializeForm();
        this.setValidators();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onModalNewCustomerOpen() {
        this._modalService.open(CustomersNewInModalComponent, {
            centered: true,
            size: 'lg',
            backdrop: 'static'
        })
    }

    onUpdate() {
        this._submitted = true;
        if (this._updateQuotationForm.invalid) {
            return;
        }

        let existProductNotSelect = false;
        this._products.forEach(product => {
            if (!product.product_id) {
                existProductNotSelect = true;
                return;
            }
        });

        if (existProductNotSelect) {
            Swal.fire(this._messageService.BuildError('Producto sin seleccionar'));
            return;
        }

        const quotation = {
            'id': this._updateQuotationForm.get('id').value,
            'creation_date': this._updateQuotationForm.get('creation_date').value,
            'expiration_date': this._updateQuotationForm.get('expiration_date').value,
            'project': this._updateQuotationForm.get('project').value,
            'seller': this._updateQuotationForm.get('seller').value,
            'total_amount_piece': this._totals[0]['_totalAmountPiece'],
            'total_amount_kilograms': this._totals[0]['_totalAmountKilograms'],
            'discount_applied': this._totals[0]['_discountApplied'],
            'subtotal': this._totals[0]['_subTotal'],
            'vat_applied': this._totals[0]['_vatApplied'],
            'retention': this._totals[0]['_retention'],
            'total': this._totals[0]['_total'],
            'notes': this._updateQuotationForm.get('notes').value,
            'observations': this._updateQuotationForm.get('observations').value,
            'branch_office_id': this._updateQuotationForm.get('branch_office').value,
            'customer_id': this._updateQuotationForm.get('customer').value,
            'customer_contact_id': this._updateQuotationForm.get('contact').value,
            'products': this._products
        };

        this._store.dispatch(quotationsActions.updateQuotation({params: quotation}));
    }

    onClose() {
        this._router.navigate(['/quotations/index']).then();
    }

    onGetFile(quotation: QuotationModel) {
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.getQuotationFile({params: params}));
    }

    onSendToEmail(quotation: QuotationModel) {
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.sendQuotationByEmail({params: params}));
    }

    get controls() {
        return this._updateQuotationForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._branch_offices = state.auth.branch_offices;
                    this.quotation = state.quotations.quotation;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(customersActions.getAllCustomersComplete))
                .subscribe(response => {
                    this._customers = response.data.data;
                    this._loadingCustomer = false;
                    this._updateQuotationForm.get('customer').setValue(this.quotation.customer.id);
                    this._updateQuotationForm.get('contact').setValue(this.quotation.contact ? this.quotation.contact.id : '');
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(customersActions.addNewCustomerComplete))
                .subscribe(response => {
                    this.getAllCustomers();
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(quotationsActions.updateQuotationComplete))
                .subscribe(response => {
                    const messAlert = response.data.message;
                    Swal.fire(this._messageService.BuildSuccess(messAlert)).then(() => {
                    });

                    Swal.fire(this._messageService.BuildQuestionQuotation('¿Que acción desea realizar?', 'Cotización', 'Descargar PDF', 'Enviar por Correo')).then(
                        (result) => {
                            if (result.isConfirmed) {
                                this.onSendToEmail(response.data.data);
                            } else if (result.dismiss === Swal.DismissReason.cancel) {
                                this.onGetFile(response.data.data);
                            }
                        }
                    );

                    setTimeout(() => {
                        this._router.navigate(['/quotations/index']).then();
                    }, 300);
                })
        );
    }

    initializeForm(): void {
        const quotationCreationDate = this.convertToDate(this.quotation.creation_date);
        const quotationCreationDateFormat = this._dateFormatPipe.transform(quotationCreationDate, 'yyyy-MM-dd');

        const quotationExpirationDate = this.convertToDate(this.quotation.expiration_date);
        const quotationExpirationDateFormat = this._dateFormatPipe.transform(quotationExpirationDate, 'yyyy-MM-dd');

        this._updateQuotationForm = new FormGroup({
            'id': new FormControl(this.quotation.id, Validators.required),
            'creation_date': new FormControl(quotationCreationDateFormat, Validators.required),
            'expiration_date': new FormControl(quotationExpirationDateFormat, Validators.required),
            'project': new FormControl(this.quotation.project),
            'branch_office': new FormControl(this.quotation.branch_office.id, Validators.required),
            'seller': new FormControl(this.quotation.seller, Validators.required),
            'customer': new FormControl(''),
            'use_cfdi': new FormControl(''),
            'rfc': new FormControl(''),
            'fiscal_regimen': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'contact': new FormControl(''),
            'notes': new FormControl(this.quotation.notes),
            'observations': new FormControl(this.quotation.observations)
        });

        this.quotation.products.forEach(quotationProduct => {
            const row = {
                id: quotationProduct.id,
                description: quotationProduct.description,
                text_long: quotationProduct.text_long,
                unit_measurement: quotationProduct.product.unit_measurement.description,
                read_only_percent: (quotationProduct.product.unit_measurement.key_sat != 'KGM'),
                percent: quotationProduct.percent,
                amount_important: (quotationProduct.product.unit_measurement.key_sat == 'KGM') ? 'amount_kilograms' : 'amount_piece',
                amount_piece: quotationProduct.amount_piece,
                amount_kilograms: quotationProduct.amount_kilograms,
                price: quotationProduct.price,
                discount: quotationProduct.discount,
                discount_applied: quotationProduct.discount_applied,
                vat: quotationProduct.vat,
                subtotal: quotationProduct.subtotal,
                vat_applied: quotationProduct.vat_applied,
                total: quotationProduct.total,
                observations: quotationProduct.observations,
                product_id: quotationProduct.product.id,
                product: quotationProduct.product
            };

            this._products.push(row);
            this._products = [...this._products];
        });

        this._totals.push({
            _totalAmountPiece: this.quotation.total_amount_piece,
            _totalAmountKilograms: this.quotation.total_amount_kilograms,
            _discountApplied: this.quotation.discount_applied,
            _subTotal: this.quotation.subtotal,
            _vatApplied: this.quotation.vat_applied,
            _retention: this.quotation.retention,
            _total: this.quotation.total
        });
    }

    setValidators() {
        this._updateQuotationForm.get('creation_date').valueChanges
            .subscribe(creation_date => {
                const partsOfDate = creation_date.split('-');
                const date = new Date(
                    parseInt(partsOfDate[0], 0),
                    parseInt(partsOfDate[1], 0) - 1,
                    parseInt(partsOfDate[2], 0)
                );
                const expiration_date = this.setExpirationDate(date);
                this._updateQuotationForm.get('expiration_date').setValue(expiration_date);
            });

        this._updateQuotationForm.get('customer').valueChanges
            .subscribe(customer_id => {
                if (!customer_id) {
                    this._updateQuotationForm.get('use_cfdi').setValue('');
                    this._updateQuotationForm.get('rfc').setValue('');
                    this._updateQuotationForm.get('fiscal_regimen').setValue('');
                    this._updateQuotationForm.get('email').setValue('');
                    this._area = 0;
                    this._updateQuotationForm.get('cellphone').setValue('');
                    this._updateQuotationForm.get('contact').setValue('');
                    this._contacts = [];
                    return;
                }

                const customer = this._customers.find(function (customerModel) {
                    return customerModel.id === customer_id;
                });

                this._updateQuotationForm.get('use_cfdi').setValue(customer.use_cfdi.description);
                this._updateQuotationForm.get('rfc').setValue(customer.rfc);
                this._updateQuotationForm.get('fiscal_regimen').setValue(customer.fiscal_regimen.description);
                this._updateQuotationForm.get('email').setValue(customer.email);
                this._area = customer.country.phone_code;
                this._updateQuotationForm.get('cellphone').setValue(customer.cellphone);
                this._updateQuotationForm.get('contact').setValue('');
                this._contacts = customer.contacts;
            });
    }

    getAllCustomers() {
        this._loadingCustomer = true;
        this._store.dispatch(customersActions.getAllCustomers());
    }

    setExpirationDate(creation_date) {
        const expiration_date = new Date(creation_date.setMonth(creation_date.getMonth() + 1));
        return this._dateFormatPipe.transform(expiration_date, 'yyyy-MM-dd');
    }

    convertToDate(dateTime: string) {
        const partsOfDate = dateTime.split('/');
        return new Date(
            parseInt(partsOfDate[2], 0),
            parseInt(partsOfDate[1], 0) - 1,
            parseInt(partsOfDate[0], 0)
        );
    }
}
