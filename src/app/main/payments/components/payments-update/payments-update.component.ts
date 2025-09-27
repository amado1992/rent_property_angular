import { AfterViewInit, Component, Input, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Actions, ofType } from '@ngrx/effects';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';

import { AppState } from '../../../common/redux/general.reducers';
import { PaymentModel, TableRow } from '../../models/payment.model';
import * as paymentsActions from '../../redux/payments.actions';
import Swal from 'sweetalert2';
import { MessageService } from 'app/main/common/services/message.service';
import * as generalActions from 'app/main/common/redux/general.actions';
import { HttpEventType } from '@angular/common/http';
import { ContractModel } from 'app/main/contracts/models/contract.model';
import { BranchOfficeModel } from 'app/main/branch-offices/models/branch-office.model';
import { PaymentFormatModel } from 'app/main/common/models/payment-format.model';
import * as branchofficesActions from '../../../branch-offices/redux/branch-offices.actions';
import * as contractsActions from '../../../contracts/redux/contracts.actions';
import { DateFormatPipe } from 'app/main/common/pipes/dateFormat/date-format.pipe';
import { debounce } from 'lodash';
import { AnnexModel } from 'app/main/company-annexes/models/company-annex.model';
import * as annexesActions from '../../../company-annexes/redux/company-annexes.actions';
import * as expensesActions from '../../../expenses/redux/expenses.actions';
import { ExpenseModel } from 'app/main/expenses/models/expense.model';
import { FileModel } from 'app/main/common/models/file.model';

@Component({
    selector: 'app-payments-update',
    templateUrl: './payments-update.component.html',
    styleUrls: ['./payments-update.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class PaymentsUpdateComponent implements OnInit, AfterViewInit, OnDestroy {

    @Input() payment: PaymentModel;
    @Input() contractId: number = 0;
    _updatePaymentForm: FormGroup;
    _submitted = false;

    _loadingAnnex = false;
    annexes: AnnexModel[];
    _annex: AnnexModel;

    private _subscription = new Subscription();

    status: any[] = [];

    _loadingContract = false;
    contracts: ContractModel[];
    _contract: ContractModel;

    _loadingBranchOffices: boolean;
    _branchsOffices: BranchOfficeModel[];
    _branchOffices: BranchOfficeModel;

    _payment_formats: PaymentFormatModel[];

    selectedFile: string | null = null;
    autoplay: boolean = false;
    controlsVideo: boolean = true;
    loop: boolean = false;

    files: any[] = [];
    anyFiles: FileModel[] = [];
    fileDto: FileModel;
    _progress = 0;
    _uploadError = false;
    _barStatus: string;

    _loadingExpenses = false;
    expenses: ExpenseModel[];
    _expense: ExpenseModel;

    tableData: TableRow[] = [];

    isProjection: boolean = false;

    MAX_SIZE_MB: number = 200; // MB
    MAX_COUNT_FILE: number = 20;
    loadingSaving: boolean = false;

    constructor(public _activeModal: NgbActiveModal,
        private _store: Store<AppState>,
        private _actions$: Actions,
        private _messageService: MessageService,
        private _dateFormatPipe: DateFormatPipe) {
        this.getAllContractsBySearch = debounce(this.getAllContractsBySearch, 500);
        this.getBranchOffices();
        this.getExpensesBySearch = debounce(this.getExpensesBySearch, 500);
    }

    ngOnInit(): void {
        this.initializeForm();
        this.getAllContractsBySearch("");
        this.listeningActions();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            if (this.payment.branchOffices) {
                this._branchsOffices = [this.payment.branchOffices];
                this._updatePaymentForm.get('branch_offices_id').setValue(this.payment.branch_offices_id);
            }

            if (this.payment.contract) {
                this.contracts = [this.payment.contract];
                this._updatePaymentForm.get('contracts_id').setValue(this.payment.contracts_id);
                this.onInitContract(this.payment.contracts_id);

                var contractName = this.getSelectedContractText();
                this._updatePaymentForm.get('contract_name').setValue(contractName);
            }

            if (this.payment.expense) {
                if (this.payment.contract == null || this.payment.contract == undefined) {
                    const params = {
                        search: "",
                        contracts_id: 0
                    }

                    this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
                    
                } else {
                    this.expenses = [this.payment.expense];
                    this._updatePaymentForm.get('expenses_id').setValue(this.payment.expenses_id);
                }

                this.expenseInit();
                var expenseName = this.getSelectedExpenseText();
                this._updatePaymentForm.get('expense_name').setValue(expenseName);
            }

            if (this._payment_formats.length > 0) {
                this._updatePaymentForm.get('payment_formats_id').setValue(this.payment.payment_formats_id);
            }

            if (this.payment.mode) {
                this.status = [this.payment.mode];
                this._updatePaymentForm.get('mode_id').setValue(this.payment.mode_id);
                this.onChangeStatus(this.payment.mode_id);
            }

        }, 1000);
    }

    ngOnDestroy(): void {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }

    onUpdate(): void {
        this._submitted = true;
        if (this._updatePaymentForm.invalid) {
            return;
        }
        let id = this.payment.id;
        var payment = new PaymentModel();

        payment.id = id;
        payment.observation = this._updatePaymentForm.get('observation').value;
        payment.expiration_start_date = this._updatePaymentForm.get('expiration_start_date').value;
        payment.expiration_end_date = this._updatePaymentForm.get('expiration_end_date').value;
        payment.amount_money = this._updatePaymentForm.get('amount_money').value ?? 0;
        payment.contracts_id = this._updatePaymentForm.get('contracts_id').value;
        payment.branch_offices_id = this._updatePaymentForm.get('branch_offices_id').value;
        payment.payment_formats_id = this._updatePaymentForm.get('payment_formats_id').value;
        payment.payment_term = this._updatePaymentForm.get('payment_term').value;

        // new fields
        payment.paid_date = this._updatePaymentForm.get('paid_date').value;
        payment.payment_invoice_number = this._updatePaymentForm.get('payment_invoice_number').value;
        payment.projection_amount_money = this._updatePaymentForm.get('projection_amount_money').value;
        payment.mode_id = this._updatePaymentForm.get('mode_id').value;
        payment.expenses_id = this._updatePaymentForm.get('expenses_id').value ?? this.payment.expenses_id;
        payment.any_files = this.anyFiles;

        if (!this.isProjection) {
            this._updatePaymentForm.get('projection_amount_money').setValue(this.payment.projection_amount_money);
            payment.projection_amount_money = this._updatePaymentForm.get('projection_amount_money').value;
        } else {
            this._updatePaymentForm.get('amount_money').setValue(this.payment.projection_amount_money);
            payment.amount_money = this._updatePaymentForm.get('amount_money').value;
        }

        this.loadingSaving = true;

        this._store.dispatch(paymentsActions.updatePayment({ params: payment }));
    }

    onClose(): void {
        this._activeModal.close();
    }

    get controls() {
        return this._updatePaymentForm.controls;
    }

    listeningActions() {
        this._subscription.add(this._store.subscribe((state) => {
            if (state.auth.auth) {
                this._payment_formats = state.auth.payment_formats;
                this.status = state.auth.mode;

                this.MAX_SIZE_MB = state.auth.info_file[0].max_sum_size_file_mb;
                this.MAX_COUNT_FILE = state.auth.info_file[2].max_count_file;
            }
        }));

        this._subscription.add(
            this._actions$
                .pipe(ofType(paymentsActions.updatePaymentComplete))
                .subscribe(response => {
                    this.onClose();
                    this.loadingSaving = false;
                })
        );

        this._subscription.add(
            this._actions$
                .pipe(ofType(contractsActions.getAllContractsBySearchComplete))
                .subscribe(response => {
                    this.contracts = response.data.data;
                    this._loadingContract = false;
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
                .pipe(ofType(expensesActions.getAllExpensesBySearchComplete))
                .subscribe(response => {
                    this.expenses = response.data.data;
                    this._loadingExpenses = false;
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
    }

    initializeForm(): void {
        const start = this._dateFormatPipe.transform(this.payment.expiration_start_date, 'yyyy-MM-dd');
        const end = this._dateFormatPipe.transform(this.payment.expiration_end_date, 'yyyy-MM-dd');

        const paidDate = this._dateFormatPipe.transform(this.payment.paid_date, 'yyyy-MM-dd');

        this._updatePaymentForm = new FormGroup({
            'id': new FormControl(this.payment.id, Validators.required),
            'observation': new FormControl(this.payment.observation),
            'expiration_start_date': new FormControl(start, Validators.required),
            'expiration_end_date': new FormControl(end, Validators.required),
            'amount_money': new FormControl(this.payment.amount_money, Validators.required),
            'contracts_id': new FormControl(this.payment.contracts_id),
            'branch_offices_id': new FormControl(this.payment.branch_offices_id),
            'payment_formats_id': new FormControl(this.payment.payment_formats_id, Validators.required),
            'payment_term': new FormControl(this.payment.payment_term),

            // new fields
            'paid_date': new FormControl(paidDate),
            'payment_invoice_number': new FormControl(this.payment.payment_invoice_number),
            'projection_amount_money': new FormControl(this.payment.projection_amount_money),
            'mode_id': new FormControl(this.payment.mode_id, Validators.required),
            'expenses_id': new FormControl(null),

            'expense_name': new FormControl(''),
            'contract_name': new FormControl('')
        });

        this.anyFiles = JSON.parse(JSON.stringify(this.payment.any_files));
    }

    onChangeCategory(event) {

    }

    getAllContractsBySearch(event) {
        this._loadingContract = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        const params = {
            search: text
        }
        this._store.dispatch(contractsActions.getAllContractsBySearch({ params: params }));
    }

    onChangeContract(event) {
        if (!event) {
            this._contract = new ContractModel();
            this.expenses = [];
            this._updatePaymentForm.get('expenses_id').setValidators(null);
            this._updatePaymentForm.get('expenses_id').setValue(null);

            const params = {
                search: "",
                contracts_id: this._contract.id
            }

            this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
            return;
        }

        this._contract = this.contracts.find(function (row) {
            return row.id === event;
        });

        if (this._contract != undefined) {
            this._updatePaymentForm.get('contracts_id').setValue(this._contract.id);

            this._loadingExpenses = true;
            this.expenses = [];
            this._updatePaymentForm.get('expenses_id').setValidators(Validators.required);
            this._updatePaymentForm.get('expenses_id').setValue(null);

            const params = {
                search: "",
                contracts_id: this._contract.id
            }

            this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
        }
    }

    onInitContract(event) {
        if (!event) {
            this._contract = new ContractModel();
            this.expenses = [];
            this._updatePaymentForm.get('expenses_id').setValidators(null);
            this._updatePaymentForm.get('expenses_id').setValue(null);

            const params = {
                search: "",
                contracts_id: this._contract.id
            }

            this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
            return;
        }

        this._contract = this.contracts.find(function (row) {
            return row.id === event;
        });

        if (this._contract != undefined) {
            this._updatePaymentForm.get('contracts_id').setValue(this._contract.id);

            this._loadingExpenses = true;
            this.expenses = [];
            this._updatePaymentForm.get('expenses_id').setValidators(Validators.required);
            this._updatePaymentForm.get('expenses_id').setValue(null);

            const params = {
                search: "",
                contracts_id: this._contract.id
            }

            this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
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

        data.append("model", 'Payment');
        data.append("folder_name", this.payment.folder_name);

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

    previewFile(url: string) {
        this.selectedFile = url;
    }

    onChangeAnnex(event) {
    }

    // Función para formatear números como moneda
    formatCurrency(value: number): string {
        return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
    }

    onChangeStatus(event) {
        if (!event) {
            return;
        }

        const status = this.status.find(function (row) {
            return row.id === event;
        });

        if (status != undefined) {
            this.isProjection = status.key == 'PROJECTION' ? true : false;
        }
    }

    getExpensesBySearch(event) {
        this._loadingExpenses = true;
        var text = "";
        if (event != "") {
            text = event.term
        }

        var _contractId = this.contractId;

        if (this._contract != undefined && this.contractId == 0) {
            if (this._contract.id > 0) {
                _contractId = this._contract.id;
            }
        }

        const params = {
            search: text,
            contracts_id: _contractId
        }

        this._store.dispatch(expensesActions.getAllExpensesBySearch({ params: params }));
    }

    onChangeExpense(event) {

        this.tableData = [];

        if (!event) {
            return;
        }

        this._expense = this.expenses.find(function (row) {
            return row.id === event;
        });

        if (this._expense != undefined) {
            this.tableData.push({
                priceWithoutVAT: parseFloat(Number(this._expense.amount_money).toFixed(2)),
                vat: parseFloat(Number(this._expense.iva_base_currency).toFixed(2)),
                priceWithVAT: parseFloat(Number(this._expense.price_with_vat).toFixed(2)),
                feeCB: parseFloat(Number(this._expense.fee_base_currency).toFixed(2)),
                priceWithVATAndFee: parseFloat(Number(this._expense.price_with_vat_and_fee).toFixed(2)),
                transfer: parseFloat(Number(this._expense.amount_money).toFixed(2)),
                percent: parseFloat(Number(this._expense.percent).toFixed(2))
            });
        }
    }

    expenseInit() {
        this.tableData = [];
        this._expense = this.payment.expense;

        if (this._expense != undefined) {
            this.tableData.push({
                priceWithoutVAT: parseFloat(Number(this._expense.amount_money).toFixed(2)),
                vat: parseFloat(Number(this._expense.iva_base_currency).toFixed(2)),
                priceWithVAT: parseFloat(Number(this._expense.price_with_vat).toFixed(2)),
                feeCB: parseFloat(Number(this._expense.fee_base_currency).toFixed(2)),
                priceWithVATAndFee: parseFloat(Number(this._expense.price_with_vat_and_fee).toFixed(2)),
                transfer: parseFloat(Number(this._expense.amount_money).toFixed(2)),
                percent: parseFloat(Number(this._expense.percent).toFixed(2))
            });
        }
    }

    getSelectedExpenseText(): string {
        const selectedExpense = this._expense;

        if (!selectedExpense) return 'Ningún gasto seleccionado';

        const formattedDate = this._dateFormatPipe.transform(
            selectedExpense.date_created,
            "d 'de' MMMM 'de' y"
        );

        var mode = selectedExpense.payment?.mode_payment[0]?.mode_name ?? "Sin pagar";

        return `${selectedExpense.folio}-${selectedExpense.product?.name}-${formattedDate}`;
    }

    getSelectedContractText(): string {
        const selectedId = this._updatePaymentForm.get('contracts_id').value;
        const selectedContract = this.contracts.find(item => item.id === selectedId);

        if (!selectedContract) return 'Ningún contrato seleccionado';

        return `${selectedContract.folio}-${selectedContract.customer?.reason_social}-${selectedContract.property?.name}`;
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
