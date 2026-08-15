import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';
import { OrdersGateway } from './orders.gateway';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private ordersGateway: OrdersGateway,
  ) {}

  async create(dto: CreateOrderDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('O pedido deve conter pelo menos um item');
    }

    // Fetch product details for price calculation
    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map<string, any>(products.map((p) => [p.id, p]));

    let total = 0;
    const orderItemsData = dto.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new NotFoundException(`Produto com ID ${item.productId} não foi encontrado`);
      }
      const unitPrice = product.price;
      const totalPrice = unitPrice * item.quantity;
      total += totalPrice;

      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      };
    });

    const order = await this.prisma.order.create({
      data: {
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        customerAddress: dto.customerAddress,
        tableNumber: dto.tableNumber,
        notes: dto.notes,
        total,
        restaurantId: dto.restaurantId,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    // Notify via WebSockets
    this.ordersGateway.notifyNewOrder(dto.restaurantId, order);

    return order;
  }

  async findByRestaurant(restaurantId: string) {
    return this.prisma.order.findMany({
      where: { restaurantId },
      include: {
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: { items: true },
    });

    this.ordersGateway.notifyOrderStatusChanged(updated.restaurantId, updated);

    return updated;
  }
}
