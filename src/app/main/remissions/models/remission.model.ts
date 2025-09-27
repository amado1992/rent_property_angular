import {ProductModel} from '../../products/models/product.model';
import {QuotationModel} from '../../quotations/models/quotation.model';

export class RemissionModel {
    id: number;
    number: string;
    date: string;
    address: string;
    location: string;
    receives: string;
    observations: string;
    quotation: QuotationModel;
    products: RemissionProductModel[];
}

export class RemissionProductModel {
    id: number;
    description: string;
    amount_piece: number;
    amount_kilograms: number;
    observations: string;
    product: ProductModel;
}
