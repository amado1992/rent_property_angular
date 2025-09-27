import { UnitMeasurementModel } from '../../common/models/unit-measurement.model';
import { CatalogueModel } from '../../catalogs/models/catalogue.model';
import { ProviderModel } from 'app/main/providers/models/provider.model';
import { FileModel } from 'app/main/common/models/file.model';

export class ProductModel {
    id: number;
    number: string;
    description: string;
    purchase_price: number;
    price_level: number;
    sale_price: number;
    weight: number;
    amount: number;
    minimum_amount: number;
    category: any;
    provider: ProviderModel;
    catalogue: CatalogueModel;
    unit_measurement: UnitMeasurementModel;
    url_complete: string;
    url_image: string;
    categorys_id: number;
    name: string;
    folder_name: string;
    folder_path: string;
    any_files: FileModel[];
}
