import { FileModel } from "app/main/common/models/file.model";

export class PaymentModel {
  id: number;
  public folio: string;
  public date_created: Date;
  public payment_term: number;
  public url_file: string;
  public observation: string;
  public contracts_id: number;
  public payment_formats_id: number;
  public expiration_start_date;
  public expiration_end_date;
  public amount_money;
  public branch_offices_id: number;
  public annexes_id: number;

  // new fields
  public paid_date: Date;
  public payment_invoice_number: string;
  public projection_amount_money: number;
  public mode_id: number;
  public expenses_id: number;

  public contract: any;
  public paymentFormat: any;
  public branchOffices: any;
  public url_complete: any;
  public annex: any;
  public expense: any;
  public mode: any;
  public currencyExchangeRate: any;

  any_files: FileModel[];
  folder_name: string;
  folder_path: string;
}


export class TableRow {
  priceWithoutVAT: number;
  vat: number;
  priceWithVAT: number;
  feeCB: number;
  priceWithVATAndFee: number;
  transfer: number;
  percent: number;
}
