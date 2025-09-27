import { BranchOfficeModel } from "app/main/branch-offices/models/branch-office.model";
import { ProductModel } from "app/main/products/models/product.model";
import { ProprietaryModel } from "app/main/proprietors/models/proprietary.model";

export class UnitModel {
    id: number;
    name: string;
    address: string;
    description: string;
    area: number;
    types_units_id: number;
    properties_id: number;

    property: any;
    typeUnit: any;
    
    constructor() {
        this.id = 0;
    }
}