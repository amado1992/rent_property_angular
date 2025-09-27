import { BranchOfficeModel } from "app/main/branch-offices/models/branch-office.model";
import { ProductModel } from "app/main/products/models/product.model";

export class InventoryModel {
    id: number;
    product_id: number;
    branch_offices_id: number;
    quantity: number;
    sold: number;
    given: number;
    folio: number;
    sales_price: number;
    purchase_price: number;
    revenues: number;
    date_created: number;
    branchOffices: BranchOfficeModel;
    product: ProductModel;
    
    constructor() {
        this.id = 0;
        this.quantity = 0;
        this.given = 0;
        this.sold = 0;
    }
}