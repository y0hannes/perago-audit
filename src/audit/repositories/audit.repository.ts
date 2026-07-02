import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { AuditLogEntity } from '../entities/audit-log.entity';

export interface CreateAuditLogInput {
  eventType: string;
  entityId: string;
  entityName?: string;
  oldParentId?: string | null;
  newParentId?: string | null;
  payload: object;
}

@Injectable()
export class AuditRepository {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly repo: Repository<AuditLogEntity>,
  ) {}

  async create(input: CreateAuditLogInput): Promise<AuditLogEntity> {
    const log = this.repo.create({
      eventType: input.eventType,
      entityId: input.entityId,
      entityName: input.entityName ?? null,
      oldParentId: input.oldParentId ?? null,
      newParentId: input.newParentId ?? null,
      payload: input.payload,
    });
    return this.repo.save(log);
  }

  findAll(): Promise<AuditLogEntity[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  findByEntity(entityId: string): Promise<AuditLogEntity[]> {
    return this.repo.find({
      where: { entityId },
      order: { createdAt: 'DESC' },
    });
  }

  findByEventType(eventType: string): Promise<AuditLogEntity[]> {
    return this.repo.find({
      where: { eventType },
      order: { createdAt: 'DESC' },
    });
  }

  findByDateRange(from: Date, to: Date): Promise<AuditLogEntity[]> {
    return this.repo.find({
      where: { createdAt: Between(from, to) },
      order: { createdAt: 'DESC' },
    });
  }
}
