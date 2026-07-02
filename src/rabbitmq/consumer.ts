import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { AuditService } from '../audit/services/audit.service';

/**
 * RabbitMQ consumer for all position.* events published by perago-ems.
 *
 * Each handler:
 *  1. Extracts the payload
 *  2. Calls AuditService.record() to persist the log
 *  3. ACKs the message on success
 *  4. NACKs (with requeue=false → DLQ) on failure
 */
@Controller()
export class AuditConsumer {
  private readonly logger = new Logger(AuditConsumer.name);

  constructor(private readonly auditService: AuditService) {}

  // ─── position.created ────────────────────────────────────────────────────────

  @EventPattern('position.created')
  async handlePositionCreated(@Payload() data: any, @Ctx() ctx: RmqContext) {
    const channel = ctx.getChannelRef();
    const message = ctx.getMessage();
    try {
      await this.auditService.record({
        eventType: 'position.created',
        entityId: data.positionId,
        entityName: data.name,
        newParentId: data.parentId ?? null,
        payload: data,
      });
      channel.ack(message);
    } catch (err) {
      this.logger.error(`position.created handler failed: ${err?.message}`);
      channel.nack(message, false, false); // send to DLQ
    }
  }

  // ─── position.updated ────────────────────────────────────────────────────────

  @EventPattern('position.updated')
  async handlePositionUpdated(@Payload() data: any, @Ctx() ctx: RmqContext) {
    const channel = ctx.getChannelRef();
    const message = ctx.getMessage();
    try {
      await this.auditService.record({
        eventType: 'position.updated',
        entityId: data.positionId,
        entityName: data.newName,
        payload: data,
      });
      channel.ack(message);
    } catch (err) {
      this.logger.error(`position.updated handler failed: ${err?.message}`);
      channel.nack(message, false, false);
    }
  }

  // ─── position.deleted ────────────────────────────────────────────────────────

  @EventPattern('position.deleted')
  async handlePositionDeleted(@Payload() data: any, @Ctx() ctx: RmqContext) {
    const channel = ctx.getChannelRef();
    const message = ctx.getMessage();
    try {
      await this.auditService.record({
        eventType: 'position.deleted',
        entityId: data.positionId,
        payload: data,
      });
      channel.ack(message);
    } catch (err) {
      this.logger.error(`position.deleted handler failed: ${err?.message}`);
      channel.nack(message, false, false);
    }
  }

  // ─── position.moved ──────────────────────────────────────────────────────────

  @EventPattern('position.moved')
  async handlePositionMoved(@Payload() data: any, @Ctx() ctx: RmqContext) {
    const channel = ctx.getChannelRef();
    const message = ctx.getMessage();
    try {
      await this.auditService.record({
        eventType: 'position.moved',
        entityId: data.positionId,
        oldParentId: data.oldParentId ?? null,
        newParentId: data.newParentId ?? null,
        payload: data,
      });
      channel.ack(message);
    } catch (err) {
      this.logger.error(`position.moved handler failed: ${err?.message}`);
      channel.nack(message, false, false);
    }
  }
}
