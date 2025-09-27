import {AfterViewInit, Component, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {Actions, ofType} from '@ngrx/effects';
import {Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {Subscription} from 'rxjs';
import Swal from 'sweetalert2';

import {QuotationModel} from '../../models/quotation.model';
import {AppState} from '../../../common/redux/general.reducers';
import {CustomerModel} from '../../../customers/models/customer.model';
import {MessageService} from '../../../common/services/message.service';
import * as customersActions from '../../../customers/redux/customers.actions';
import {DateFormatPipe} from '../../../common/pipes/dateFormat/date-format.pipe';
import * as quotationsActions from '../../../quotations/redux/quotations.actions';
import {repeaterAnimation} from '../../../common/animations/form-repeater.animation';
import {BranchOfficeModel} from '../../../branch-offices/models/branch-office.model';
import { CustomersNewInModalComponent } from 'app/main/customers/components/customers-new-in-modal/customers-new-in-modal.component';

@Component({
    selector: 'app-quotations-new',
    templateUrl: './quotations-new.component.html',
    styleUrls: ['./quotations-new.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations: [repeaterAnimation]
})
export class QuotationsNewComponent implements OnInit, AfterViewInit, OnDestroy {

    _addNewQuotationForm: FormGroup;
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

    ngAfterViewInit(): void {
        setTimeout(() => {
            if (this._branch_offices.length === 1) {
                this.controls.branch_office.setValue(this._branch_offices[0].id);
            }
        }, 0);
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

    onCreate() {
        this._submitted = true;
        if (this._addNewQuotationForm.invalid) {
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
            'creation_date': this._addNewQuotationForm.get('creation_date').value,
            'expiration_date': this._addNewQuotationForm.get('expiration_date').value,
            'project': this._addNewQuotationForm.get('project').value,
            'seller': this._addNewQuotationForm.get('seller').value,
            'total_amount_piece': this._totals[0]['_totalAmountPiece'],
            'total_amount_kilograms': this._totals[0]['_totalAmountKilograms'],
            'discount_applied': this._totals[0]['_discountApplied'],
            'subtotal': this._totals[0]['_subTotal'],
            'vat_applied': this._totals[0]['_vatApplied'],
            'retention': this._totals[0]['_retention'],
            'total': this._totals[0]['_total'],
            'notes': this._addNewQuotationForm.get('notes').value,
            'observations': this._addNewQuotationForm.get('observations').value,
            'branch_office_id': this._addNewQuotationForm.get('branch_office').value,
            'customer_id': this._addNewQuotationForm.get('customer').value,
            'customer_contact_id': this._addNewQuotationForm.get('contact').value,
            'products': this._products
        };

        this._store.dispatch(quotationsActions.addNewQuotation({params: quotation}));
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

    onSendToEmail(quotation: QuotationModel){
        const params = {
            id: quotation.id
        };
        this._store.dispatch(quotationsActions.sendQuotationByEmail({params: params}));
    }

    get controls() {
        return this._addNewQuotationForm.controls;
    }

    listeningActions() {
        this._subscription.add(
            this._store.subscribe((state) => {
                if (state.auth.auth) {
                    this._branch_offices = state.auth.branch_offices;
                }
            })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(customersActions.getAllCustomersComplete))
                .subscribe(response => {
                    this._customers = response.data.data;
                    this._loadingCustomer = false;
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
                .pipe(ofType(quotationsActions.addNewQuotationComplete))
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
        const to_date = this._dateFormatPipe.transform(new Date(), 'yyyy-MM-dd');
        const expiration_date = this.setExpirationDate(new Date());

        this._addNewQuotationForm = new FormGroup({
            'creation_date': new FormControl(to_date, Validators.required),
            'expiration_date': new FormControl(expiration_date, Validators.required),
            'project': new FormControl(''),
            'branch_office': new FormControl('', Validators.required),
            'seller': new FormControl('', Validators.required),
            'customer': new FormControl('', Validators.required),
            'use_cfdi': new FormControl(''),
            'rfc': new FormControl(''),
            'fiscal_regimen': new FormControl(''),
            'email': new FormControl(''),
            'cellphone': new FormControl(''),
            'contact': new FormControl(''),
            'notes': new FormControl(''),
            'observations': new FormControl('Precios sujetos a cambios sin previo aviso.\n' +
                'Flete L.A.B. (Libre de Maniobras)\n' +
                'Forma de Pago: Contado\n' +
                'En fabricación de medidas especiales no se aceptan devoluciones. En caso de cancelación, se cobrara el 20% sobre el total de su factura.\n' +
                'Vigencia de la Cotización: 5 Días o Antes de que el precio suba. PESO TEORICO, LOS IMPORTES PUEDEN VARIAR DE ACUERDO AL PESO DE LA BASCULA.')
        });

        this._totals.push({
            _totalAmountPiece: '0.00',
            _totalAmountKilograms: '0.00',
            _discountApplied: '0.00',
            _subTotal: '0.00',
            _vatApplied: '0.00',
            _retention: '0.00',
            _total: '0.00'
        });
    }

    setValidators() {
        this._addNewQuotationForm.get('creation_date').valueChanges
            .subscribe(creation_date => {
                const partsOfDate = creation_date.split('-');
                const date = new Date(
                    parseInt(partsOfDate[0], 0),
                    parseInt(partsOfDate[1], 0) - 1,
                    parseInt(partsOfDate[2], 0)
                );
                const expiration_date = this.setExpirationDate(date);
                this._addNewQuotationForm.get('expiration_date').setValue(expiration_date);
            });

        this._addNewQuotationForm.get('customer').valueChanges
            .subscribe(customer_id => {
                if (!customer_id) {
                    this._addNewQuotationForm.get('use_cfdi').setValue('');
                    this._addNewQuotationForm.get('rfc').setValue('');
                    this._addNewQuotationForm.get('fiscal_regimen').setValue('');
                    this._addNewQuotationForm.get('email').setValue('');
                    this._area = 0;
                    this._addNewQuotationForm.get('cellphone').setValue('');
                    this._addNewQuotationForm.get('contact').setValue('');
                    this._contacts = [];
                    return;
                }

                const customer = this._customers.find(function (customerModel) {
                    return customerModel.id === customer_id;
                });

                this._addNewQuotationForm.get('use_cfdi').setValue(customer.use_cfdi.description);
                this._addNewQuotationForm.get('rfc').setValue(customer.rfc);
                this._addNewQuotationForm.get('fiscal_regimen').setValue(customer.fiscal_regimen.description);
                this._addNewQuotationForm.get('email').setValue(customer.email);
                this._area = customer.country.phone_code;
                this._addNewQuotationForm.get('cellphone').setValue(customer.cellphone);
                this._addNewQuotationForm.get('contact').setValue('');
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
}
