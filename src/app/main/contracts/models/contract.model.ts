import { FileModel } from "app/main/common/models/file.model";
import { PaymentFormatModel } from "app/main/common/models/payment-format.model";
import { CustomerModel } from "app/main/customers/models/customer.model";
import { PropertyModel } from "app/main/properties/models/property.model";

export class ContractModel {
    id: number;
    folio: string
    date_created: Date;
    lease_start_date: Date;
    lease_end_date: Date;
    status: string;
    maintenance_price: string;
    rental_price: number;
    internet: number;
    payment_term: number;
    url_file: string;
    url_complete: any[];
    customers_id: number;
    properties_id: number;
    types_leases_id: number;
    payment_formats_id: number;
    deleted: boolean;

    legal_policy: number;
    fee: number;
    total_initial_onetime_expense: number;
    guarantee_deposit: number;
    guarantee_deposit_proprietary: number;
    include_first_payment_receipt: number;
    total_services_products: number;
    total_monthly_expense: number;
    subtotal_monthly_expense_without_tax: number;
    total_tax: number;
    total_final_expense: number;
    iva: number;

    customer: CustomerModel;
    paymentFormat: PaymentFormatModel;
    property: PropertyModel;
    typesLease: any;
    products: any[];
    fee_onetime: number;
    guarantee_deposit_fee: number;
    guarantee_deposit_proprietary_fee: number;
    total_guarantee_deposit: number;
    total_guarantee_deposit_proprietary: number;
    guarantee_deposit_percent: number;
    percent: number;
    surplus: number;
    note: string;
    template: string;
    will_renew: string;
    companies_id: number;

    rental_price_vat_included: number;
    guarantee_deposit_vat_included: number;
    guarantee_deposit_proprietary_vat_included: number;
    legal_policy_vat_included: number;
    contract_no: string;
    use_custom_folio: boolean;
    custom_folio: string;
    payment_lease_agreement_month_one: number;
    payment_lease_agreement_each_month: number;
    payment_comments: string;
    signed_with_owner: boolean;
    mi_x: string;
    folder_name: string;
    folder_path: string;
    any_files: FileModel[];

    constructor() {
        this.id = 0;
    }
}