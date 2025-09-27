
export const COLLECTION =
    [
        { id: 'TOTAL_INVOICE_COLLECTION', name: 'COBRO FACTURA TOTAL', operation_key: 'Collection' },
        { id: 'TABLE_COLLECTION', name: 'COBRO TABLA', operation_key: 'Collection' },
        { id: 'SERVICE_FEE_COLLECTION', name: 'COBRO SERVICE FEE', operation_key: 'Collection' },

        // filter by category and company
        { id: 'TOTAL_INVOICE', name: 'TOTALIDAD FACTURAS FACTURA TOTAL', operation_key: 'Collection' },
        { id: 'GRAND_TOTAL', name: 'TOTALIDAD FACTURAS GRAN TOTAL', operation_key: 'Collection' },
        { id: 'SERVICE_FEE', name: 'TOTALIDAD FACTURAS SERVICE FEE', operation_key: 'Collection' },

        { id: 'PETTY_CASH_MOVEMENT', name: 'MOVIMIENTO CAJA CHICA Y CONTROL DE PAGOS', operation_key: 'None' },
        { id: 'PETTY_CASH_MOVEMENT_BY_COMPANY', name: 'MOVIMIENTO CAJA CHICA Y CONTROL DE PAGOS POR EMPRESA', operation_key: 'None' }
    ];

export const PAYMENT =
    [
        { id: 'INVOICE_GENERAL', name: 'FACTURA GENERAL', operation_key: 'None' },
        { id: 'INVOICE_BY_COMPANY', name: 'FACTURAS POR EMPRESA', operation_key: 'None' },
        { id: 'PAID', name: 'PAGADO', operation_key: 'None' }
    ];