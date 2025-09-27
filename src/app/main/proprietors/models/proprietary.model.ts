import { BranchOfficeModel } from "app/main/branch-offices/models/branch-office.model";
import { CologneModel } from "app/main/common/models/cologne.model";
import { CountryModel } from "app/main/common/models/country.model";
import { FiscalRegimenModel } from "app/main/common/models/fiscal-regimen.model";
import { LocationModel } from "app/main/common/models/location.model";
import { MunicipalityModel } from "app/main/common/models/municipality.model";
import { PaymentFormatModel } from "app/main/common/models/payment-format.model";
import { PaymentMethodModel } from "app/main/common/models/payment-method.model";
import { PostalCodeModel } from "app/main/common/models/postal-code.model";
import { StateCountryModel } from "app/main/common/models/state-country.model";
import { UseCFDIModel } from "app/main/common/models/use-cfdi.model";
import { ProductModel } from "app/main/products/models/product.model";

export class ProprietaryModel {
    id: number;
    name: string;
    last_name: string;
    address: string;
    sex: string;
    identity_document: string;

    reason_social: string;
    rfc: string;
    email: string;
    cellphone: string;
    phone: string;
    street: string;
    interior_number: string;
    exterior_number: string;
    payment_term: string;
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    fiscal_regimen: FiscalRegimenModel;
    use_cfdi: UseCFDIModel;
    payment_method: PaymentMethodModel;
    payment_format: PaymentFormatModel;
    cologne: CologneModel;
    location: LocationModel;
    municipality: MunicipalityModel;
    state_country: StateCountryModel;
    country: CountryModel;
    postal_code: PostalCodeModel;

    constructor() {
        this.id = 0;
    }
}