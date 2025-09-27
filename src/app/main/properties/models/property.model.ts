import { BranchOfficeModel } from "app/main/branch-offices/models/branch-office.model";
import { CologneModel } from "app/main/common/models/cologne.model";
import { CountryModel } from "app/main/common/models/country.model";
import { FileModel } from "app/main/common/models/file.model";
import { LocationModel } from "app/main/common/models/location.model";
import { MunicipalityModel } from "app/main/common/models/municipality.model";
import { PostalCodeModel } from "app/main/common/models/postal-code.model";
import { StateCountryModel } from "app/main/common/models/state-country.model";
import { ProductModel } from "app/main/products/models/product.model";
import { ProprietaryModel } from "app/main/proprietors/models/proprietary.model";

export class PropertyModel {
    id: number;
    name: string;
    address: string;
    description: string;
    types_properties_id: number;
    proprietors_id: number;

    maintenance_price: string;
    rental_price: number;
    total_surface: number;
    covered_surface: number;
    parking: number;
    bedroom: number;
    description_bedroom: string;
    half_bathroom: number;
    bathroom: number;
    years_seniority: number;

    status: string;
    proprietors: ProprietaryModel[];
    typeProperty: any;
    
    street: string;
    interior_number: string;
    exterior_number: string;
    cologne: CologneModel;
    location: LocationModel;
    municipality: MunicipalityModel;
    state_country: StateCountryModel;
    country: CountryModel;
    postal_code: PostalCodeModel;
    cologne_id: number;
    location_id: number;
    municipality_id: number;
    state_country_id: number;
    country_id: number;
    postal_code_id: number;
    inline_address: string;

    terrace: number;
    number_parking_spaces: string;
    basement_assigned_parking: string;
    name_administration_contact: string;
    phone_administration_contact: string;
    name_lobby_contact: string;
    phone_lobby_contact: string;
    property_number: string;
    email_administration_contact: string;
    furnished: boolean;
    includes_internet: boolean;

    elevators: boolean;
    integral_kitchen: boolean;
    security: boolean;
    playground_area: boolean;
    gym: boolean;
    party_room: boolean;
    multi_purpose_room: boolean;
    swimming_pool: boolean;
    no_pets: boolean;
    any_files: FileModel[];
    folder_name: string;
    folder_path: string;
    
    constructor() {
        this.id = 0;
    }
}