import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogEntity } from './audit/entities/audit-log.entity';
import { AuditController } from './audit/controllers/audit.controller';
import { AuditService } from './audit/services/audit.service';
import { AuditRepository } from './audit/repositories/audit.repository';
import { AuditConsumer } from './rabbitmq/consumer';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [AuditLogEntity],
        synchronize: true, // auto-creates audit_logs table on first start
        ssl: true,
        extra: {
          ssl: { rejectUnauthorized: false },
          connectionTimeoutMillis: 30000,
        },
      }),
    }),

    TypeOrmModule.forFeature([AuditLogEntity]),
  ],
  controllers: [AuditController],
  providers: [AuditService, AuditRepository, AuditConsumer],
})
export class AppModule {}
