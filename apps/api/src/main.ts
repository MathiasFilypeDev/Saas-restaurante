import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global pipes for DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: '*',
  });

  // Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('SaaS Restaurante API')
    .setDescription('API de Gestão de Restaurantes, Cardápios e Pedidos em Tempo Real')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Backend NestJS rodando na porta ${port}`);
  console.log(`📚 Documentação Swagger disponível em http://localhost:${port}/docs`);
}
bootstrap();
