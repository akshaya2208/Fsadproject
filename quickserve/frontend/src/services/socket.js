import { io } from 'socket.io-client';

const socket = io(process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000', {
  autoConnect: false,
});

export const connectSocket = () => socket.connect();
export const disconnectSocket = () => socket.disconnect();
export const joinKitchen = () => socket.emit('joinKitchen');
export const joinCustomerTable = (tableId) => socket.emit('joinCustomer', tableId);

export const onOrderStatusUpdate = (callback) => {
  socket.on('orderStatusUpdate', callback);
  return () => socket.off('orderStatusUpdate', callback);
};

export const onNewOrder = (callback) => {
  socket.on('newOrder', callback);
  return () => socket.off('newOrder', callback);
};

export default socket;
