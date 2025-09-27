export class AnnexModel {
    id: number;
    date_created: Date;
    client_rental_price: number;
    company_rental_price: number;
    client_furniture_rental_price: number;
    company_furniture_rental_price: number;
    furniture_companies_id: number;
    utility: number;
    status_company_id: number;
    payment_comments: string;
    signed_seal: boolean;
    contracts_id: number;
    contract: any;
    company: any;

    client_internet_rental_price: number;
    internet_companies_id: number;
    person_contracting_internet: string;
    internet_service_account: string;
    internet_service_comments: string;

    constructor() {
        this.id = 0;
    }
}
