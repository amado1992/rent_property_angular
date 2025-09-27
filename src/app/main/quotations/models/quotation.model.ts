import {ProductModel} from '../../products/models/product.model';
import {ContactModel, CustomerModel} from '../../customers/models/customer.model';
import {BranchOfficeModel} from '../../branch-offices/models/branch-office.model';

export class QuotationModel {
    id: number;
    number: string;
    creation_date: string;
    expiration_date: string;
    project: string;
    seller: string;
    status: string;
    total_amount_piece: number;
    total_amount_kilograms: number;
    discount_applied: number;
    subtotal: number;
    vat_applied: number;
    retention: number;
    total: number;
    notes: string;
    observations: string;
    branch_office: BranchOfficeModel;
    customer: CustomerModel;
    contact: ContactModel;
    products: QuotationProductModel[];
}

export class QuotationProductModel {
    id: number;
    description: string;
    text_long: string;
    amount_piece: number;
    amount_kilograms: number;
    percent: number;
    price: number;
    discount: number;
    discount_applied: number;
    vat: number;
    subtotal: number;
    vat_applied: number;
    total: number;
    observations: string;
    product: ProductModel;
}
