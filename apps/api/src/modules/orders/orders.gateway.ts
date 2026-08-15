import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class OrdersGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('joinRestaurantRoom')
  handleJoinRoom(
    @MessageBody() restaurantId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`restaurant_${restaurantId}`);
    return { event: 'joinedRoom', room: `restaurant_${restaurantId}` };
  }

  notifyNewOrder(restaurantId: string, order: any) {
    this.server.to(`restaurant_${restaurantId}`).emit('newOrder', order);
  }

  notifyOrderStatusChanged(restaurantId: string, order: any) {
    this.server.to(`restaurant_${restaurantId}`).emit('orderStatusChanged', order);
  }
}
