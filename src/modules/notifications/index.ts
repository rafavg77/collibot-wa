// Servicio de notificaciones (placeholder) - los comandos llaman a esta función para enviar mensajes
export const sendNotification = async (chatId: string, message: string): Promise<void> => {
  // Implementación real: enviar vía API externa o integrar con el cliente de WhatsApp
  console.log(`sendNotification -> to: ${chatId} | message: ${message}`);
  // Aquí podríamos envolver la llamada al bot para enviar el mensaje si es necesario.
};

export const notifyUtilityBills = async (chatId: string, billType: string = 'servicio', amount: number = 0) => {
  const message = amount > 0
    ? `💡 Nuevo recibo de ${billType}: $${amount}`
    : `💡 Nuevo recibo disponible de ${billType}`;
  await sendNotification(chatId, message);
};

export const notifyWashingMachineCycleEnd = async (chatId: string) => {
  const message = '🧺 La lavadora ha terminado su ciclo.';
  await sendNotification(chatId, message);
};