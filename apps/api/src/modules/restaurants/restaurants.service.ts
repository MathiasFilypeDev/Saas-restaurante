import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRestaurantDto, UpdateRestaurantDto } from './dto/restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateRestaurantDto) {
    const existing = await this.prisma.restaurant.findUnique({
      where: { subdomain: dto.subdomain.toLowerCase() },
    });

    if (existing) {
      throw new ConflictException('Subdomínio já está em uso por outro restaurante');
    }

    return this.prisma.restaurant.create({
      data: {
        ...dto,
        subdomain: dto.subdomain.toLowerCase(),
        userId,
      },
    });
  }

  async findMyRestaurants(userId: string) {
    return this.prisma.restaurant.findMany({
      where: { userId },
      include: {
        categories: {
          include: {
            products: true,
          },
        },
      },
    });
  }

  async findBySubdomain(subdomain: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { subdomain: subdomain.toLowerCase() },
      include: {
        categories: {
          include: {
            products: {
              where: { available: true },
            },
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurante não encontrado');
    }

    return restaurant;
  }

  async update(userId: string, id: string, dto: UpdateRestaurantDto) {
    const restaurant = await this.prisma.restaurant.findFirst({
      where: { id, userId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurante não encontrado ou acesso negado');
    }

    return this.prisma.restaurant.update({
      where: { id },
      data: {
        ...dto,
        subdomain: dto.subdomain.toLowerCase(),
      },
    });
  }
}
