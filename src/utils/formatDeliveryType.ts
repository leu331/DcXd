export function FormatDeliveryType (deliveryType: string) {
    switch (deliveryType) {
        case 'IN_PLACE':
            return 'Consumir no Local'
        case 'DELIVERY':
            return 'Entrega'
        case 'PICKUP':
            return 'Retirada'
    }
}