import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // ── 1. Create hybrid HTTP application ──────────────────────────────────────
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // ── 2. Attach RabbitMQ microservice listener ────────────────────────────────
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672');
  const exchangeName = configService.get<string>('RABBITMQ_EXCHANGE', 'hierarchy.exchange');
  const queueName = configService.get<string>('RABBITMQ_QUEUE', 'audit.queue');
  const dlqName = configService.get<string>('RABBITMQ_DLQ', 'audit.dlq');

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [rabbitmqUrl],
      queue: queueName,
      noAck: false, // manual ACK — critical for reliability
      queueOptions: {
        durable: true,
        arguments: {
          // Dead-letter exchange — failed messages go to the DLQ
          'x-dead-letter-exchange': '',
          'x-dead-letter-routing-key': dlqName,
        },
      },
      // Bind queue to topic exchange with wildcard so it receives all position.* events
      exchanges: [
        {
          name: exchangeName,
          type: 'topic',
        },
      ],
      routingKey: 'position.*',
    },
  });

  // ── 3. Global validation pipe ───────────────────────────────────────────────
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  // ── 4. Swagger documentation ────────────────────────────────────────────────
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Perago Audit Service')
    .setDescription(
      'Read-only REST API exposing the complete audit history of all position hierarchy changes.',
    )
    .setVersion('1.0')
    .addTag('Audit')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document);

  // ── 5. Start both HTTP and RabbitMQ listeners ───────────────────────────────
  await app.startAllMicroservices();

  const port = configService.get<number>('PORT', 3002);
  await app.listen(port);

  console.log(`\n🟢  Perago Audit Service running on http://localhost:${port}`);
  console.log(`📖  Swagger docs:           http://localhost:${port}/api`);
  console.log(`🐰  RabbitMQ listener:      ${rabbitmqUrl} → queue: ${queueName}`);
  console.log(`☠️   Dead Letter Queue:      ${dlqName}\n`);
}

bootstrap();
