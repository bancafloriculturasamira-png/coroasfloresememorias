export const readyOrders = <T extends { status: string }>(orders: T[]) =>
  orders.filter((order) => order.status === "PRONTO PARA ENTREGA");