import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Banco de dados PostgreSQL conectado com sucesso.');
    } catch (error) {
      this.logger.warn('⚠️ Não foi possível conectar ao banco de dados PostgreSQL. Certifique-se de que o Docker/PostgreSQL está rodando.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
