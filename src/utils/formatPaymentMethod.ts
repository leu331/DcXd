export function FormatPaymentMethod(methodPayment: string) {
    switch (methodPayment) {
        case 'CREDIT_CARD':
            return 'Cartão de Crédito';
        case 'PIX':
            return 'Pix';
        case 'MONEY':
            return 'Dinheiro' 
    }
}