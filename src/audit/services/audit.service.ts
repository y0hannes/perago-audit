import { Injectable, Logger } from '@nestjs/common';
import { AuditRepository, CreateAuditLogInput } from '../repositories/audit.repository';
import { AuditLogEntity } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly auditRepository: AuditRepository) {}

  /**
   * Called by the RabbitMQ consumer for every incoming event.
   * Throws on failure so RabbitMQ will NACK and retry the message.
   */
  async record(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    const log = await this.auditRepository.create(input);
    this.logger.log(`Audit log saved: [${input.eventType}] entityId=${input.entityId}`);
    return log;
  }

  findAll(): Promise<AuditLogEntity[]> {
    return this.auditRepository.findAll();
  }

  findByPosition(positionId: string): Promise<AuditLogEntity[]> {
    return this.auditRepository.findByEntity(positionId);
  }

  findByEventType(eventType: string): Promise<AuditLogEntity[]> {
    return this.auditRepository.findByEventType(eventType);
  }

  findByDateRange(from: string, to: string): Promise<AuditLogEntity[]> {
    return this.auditRepository.findByDateRange(new Date(from), new Date(to));
  }
}
