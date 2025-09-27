export class ExpenseModel {
    public id: number;
    public folio: string;
    public date_created: Date;
    public amount_money: number;
    public contracts_id: number;
    public branch_offices_id: number;
    public products_id: number;
    public providers_id: number;
    public observation: string;
    public operation_type_id: number;
    public percent: number;
    public iva_base_currency: number;
    public fee_base_currency: number;
    public price_with_vat_and_fee: number;
    public price_with_vat: number;
    public isProjection: boolean;

    public contract: any;
    public provider: any;
    public product: any;
    public branchOffices: any;
    public operationType: any;
    public currencyExchangeRate: any;
    public payment: any;

    constructor() {
        this.id = 0;
    }
}
