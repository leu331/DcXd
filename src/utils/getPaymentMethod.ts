export function getPaymentMethod(method: string): string {
    switch (method) {
      case "MONEY":
        return "Dinheiro";
      case "CREDIT_CARD":
        return "Cartão de Crédito";
      case "DEBIT_CARD":
        return "Cartão de Débito";
      case "PIX":
        return "Pix";
      default:
        return "Outro";
    }
  }