import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogEntity } from '../audit/entities/audit-log.entity';
import { AuditRepository } from '../audit/repositories/audit.repository';
import { AuditService } from '../audit/services/audit.service';
import { AuditConsumer } from './consumer';

/**
 * Wires together the RabbitMQ consumer with the AuditService and AuditRepository.
 *
 * NOTE: The actual transport registration happens in main.ts via
 * app.connectMicroservice() so that we can pass async config from ConfigService.
 */
@Module({
  imports: [TypeOrmModule.forFeature([AuditLogEntity])],
  providers: [AuditConsumer, AuditService, AuditRepository],
})
export class RabbitmqModule {}
