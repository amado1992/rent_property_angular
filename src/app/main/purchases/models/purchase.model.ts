import {ProductModel} from '../../products/models/product.model';
import {BranchOfficeModel} from '../../branch-offices/models/branch-office.model';
import {PaymentFormatModel} from '../../common/models/payment-format.model';
import {ProviderModel} from '../../providers/models/provider.model';
import {UserModel} from '../../users/models/user.model';
import {BillModel} from '../../bills/models/bill.model';

export class PurchaseModel {
    id: number;
    number: string;
    date: string;
    ticket_type: string;
    currency: string;
    payment_way: string;
    payment_date: string;
    discount_applied: number;
    subtotal: number;
    vat_applied: number;
    total: number;
    total_paid: number;
    status: string;
    observations: string;
    branch_office: BranchOfficeModel;
    payment_format: PaymentFormatModel;
    provider: ProviderModel;
    user_employee: UserModel;
    user_authorize: UserModel;
    bill: BillModel;
    products: PurchaseProductModel[];
}

export class PurchaseProductModel {
    id: number;
    description: string;
    amount_piece: number;
    amount_kilograms: number;
    price: number;
    discount: number;
    discount_applied: number;
    vat: number;
    subtotal: number;
    vat_applied: number;
    total: number;
    observations: string;
    amount_piece_received: number;
    amount_kilograms_received: number;
    discount_applied_received: number;
    subtotal_received: number;
    vat_applied_received: number;
    total_received: number;
    observations_received: string;
    product: ProductModel;
    provider: ProviderModel;
}

export class ReceptionModel {
    id: number;
    date: string;
    document_number: string;
    delivery_method: string;
    discount_applied: number;
    subtotal: number;
    vat_applied: number;
    total: number;
    status: string;
    observations: string;
    purchase: PurchaseModel;
    user_authorize: UserModel;
}


