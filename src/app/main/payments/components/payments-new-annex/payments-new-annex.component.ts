import { Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import * as paymentsActions from '../../redux/payments.actions';
import { AppState } from '../../../common/redux/general.reducers';
import { HttpEventType } from '@angular/common/http';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import * as generalActions from 'app/main/common/redux/general.actions';
import { PaymentModel, TableRow } from '../../models/payment.model';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import * as annexesActions from '../../../company-annexes/redux/company-annexes.actions';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { debounce } from 'lodash';
import { PaymentFormatModel } from 'app/main/common/models/payment-format.model';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import { AnnexModel } from 'app/main/company-annexes/models/company-annex.model';
import * as expensesActions from '../../../expenses/redux/expenses.actions';
import { ExpenseModel } from 'app/main/expenses/models/expense.model';

@Component({
    selector: 'app-payments-new-annex',
    templateUrl: './payments-new-annex.component.html',
    styleUrls: ['./payments-new-annex.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PaymentsNewAnnexComponent implements OnInit, OnDestroy {

    @Input() annexId: number = 0;

    _addNewPaymentForm: FormGroup;
    _submitted = false;

    private _subscription = new Subscription();

    status: any[] = [];

    files: any[] = [];
    urls: any[] = [];
    urlsComplete: any[] = [];
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    _loadingContract = false;
    contracts: ContractModel[];
    _contract: ContractModel;

    _loadingExpenses = false;
    expenses: ExpenseModel[];
    _expense: ExpenseModel;

    _loadingAnnex = false;
    annexes: AnnexModel[];
    _annex: AnnexModel;

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    _payment_formats: PaymentFormatModel[];

    selectedFile: string | null = null;

    paymentMonthlyRent: number = 0.00;
    paymentInitialRent: number = 0.00;

    tableData: TableRow[] = [];

    isProjection: boolean = false;
    loadingSaving: boolean = false;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService) {
        this.getAnnexesBySearch = debounce(this.getAnnexesBySearch, 500);
    }

    ngOnInit(): void {
        this.initializeForm();

        this.getAnnexesBySearch("");
        this.listeningActions();
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onCreate(): void {
        this._submitted = true;
        if (this._addNewPaymentForm.invalid) {
            return;
        }

        var payment = new PaymentModel();

        payment.observation = this._addNewPaymentForm.get('observation').value;
        payment.expiration_start_date = this._addNewPaymentForm.get('expiration_start_date').value;
        payment.expiration_end_date = this._addNewPaymentForm.get('expiration_end_date').value;
        payment.amount_money = this._addNewPaymentForm.get('amount_money').value ?? 0;
        payment.branch_offices_id = this._addNewPaymentForm.get('branch_offices_id').value;
        payment.payment_formats_id = this._addNewPaymentForm.get('payment_formats_id').value;
        payment.payment_term = this._addNewPaymentForm.get('payment_term').value;
        payment.url_file = this.urls.join(',');
        payment.annexes_id = this._addNewPaymentForm.get('annexes_id').value;

        // new fields
        payment.paid_date = this._addNewPaymentForm.get('paid_date').value;
        payment.payment_invoice_number = this._addNewPaymentForm.get('payment_invoice_number').value;
        payment.projection_amount_money = this._addNewPaymentForm.get('projection_amount_money').value ?? 0;
        payment.mode_id = this._addNewPaymentForm.get('mode_id').value;

        if (!this.isProjection) {
            this._addNewPaymentForm.get('projection_amount_money').setValue(0.00);
            payment.projection_amount_money = this._addNewPaymentForm.get('projection_amount_money').value;
        } else {
            this._addNewPaymentForm.get('amount_money').setValue(0.00);
            payment.amount_money = this._addNewPaymentForm.get('amount_money').value;
        }

        this.loadingSaving = true;
        
        this._store.dispatch(paymentsActions.addNewPayment({ params: payment }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._addNewPaymentForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._payment_formats = state.auth.payment_formats;
                this.status = state.auth.mode;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.addNewPaymentComplete))
                .subscribe(response => {
                    this.onClose();
                    this.loadingSaving = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(annexesActions.getAllAnnexesBySearchComplete))
                .subscribe(response => {
                    this.annexes = response.data.data;
                    this._loadingAnnex = false;

                    this.onChangeAnnex(this.annexId)

                    var annexName = this.getSelectedAnnexText();
                    this._addNewPaymentForm.get('annex_name').setValue(annexName);
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(branchofficesActions.getAllBranchOfficesComplete))
                .subscribe(response => {
                    this._branchsOffices = response.data.data;
                    this._loadingBranchOffices = false;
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
                                this.urlsComplete.push(this.files[i].url_complete)
                            }

                            setTimeout(() => this._barStatus = null, 1000);
                            return;
                    }
                })
        );
    }

    initializeForm(): void {
        this._addNewPaymentForm = new FormGroup({
            'observation': new FormControl(''),
            'expiration_start_date': new FormControl('', Validators.required),
            'expiration_end_date': new FormControl('', Validators.required),
            'amount_money': new FormControl(0.00, Validators.required),
            'annexes_id': new FormControl(null, Validators.required),
            'branch_offices_id': new FormControl(null),
            'payment_formats_id': new FormControl(3, Validators.required),
            'payment_term': new FormControl(30),

            // new fields
            'paid_date': new FormControl(''),
            'payment_invoice_number': new FormControl(''),
            'projection_amount_money': new FormControl(0.00),
            'mode_id': new FormControl(null, Validators.required),

            'annex_name': new FormControl('')
        });
    }

    onChangeAnnex(event) {
        if (!event) {
            this._annex = null;
            return;
        }

        this._annex = this.annexes.find(function (row) {
            return row.id === event;
        });

        if (this._annex != undefined) {
            this._addNewPaymentForm.get('annexes_id').setValue(this._annex.id);
        }
    }

    onChangeAmountMoney(event: any) {
        const val = event.target.value;
    }

    onChangeBranchOffices(event) {
        if (!event) {
            this._branchOffices = null;
            return;
        }
        this._branchOffices = this._branchsOffices.find(function (branchOffices) {
            return branchOffices.id === event;
        });
    }

    getBranchOffices() {
        this._loadingBranchOffices = true;
        this._store.dispatch(branchofficesActions.getAllBranchOffices());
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

        data.append("model", 'Payment');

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

    getAnnexesBySearch(event) {
        this._loadingAnnex = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text,
            annexes_id: this.annexId
        }
        this._store.dispatch(annexesActions.getAllAnnexesBySearch({ params: params }));
    }

    // Función para formatear números como moneda
    formatCurrency(value: number): string {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
    }

    onChangeStatus(event) {
        if (!event) {
            this._addNewPaymentForm.get('amount_money').setValue('');
            this._addNewPaymentForm.get('projection_amount_money').setValue('');
            return;
        }

        const status = this.status.find(function (row) {
            return row.id === event;
        });

        if (status != undefined) {

            this.isProjection = status.key == 'PROJECTION' ? true : false;

            if (this.tableData.length > 0) {
                this.isProjection ? this._addNewPaymentForm.get('projection_amount_money').setValue(this.tableData[0].transfer) : this._addNewPaymentForm.get('amount_money').setValue(this.tableData[0].transfer);
            }
        }
    }

    getSelectedAnnexText(): string {
        const selectedId = this._addNewPaymentForm.get('annexes_id').value;
        const selected = this.annexes.find(item => item.id === selectedId);

        if (!selected) return 'Ningún anexo seleccionado';

        return `${selected.contract?.folio}-${selected.contract?.company.name}`;
    }
}
