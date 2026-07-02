import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuditService } from '../services/audit.service';
import { AuditLogQueryDto } from '../dto/audit-log.dto';

@ApiTags('Audit')
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  /**
   * GET /audit
   * Returns all audit logs ordered by most recent first.
   */
  @Get()
  @ApiOperation({ summary: 'Get all audit logs' })
  findAll() {
    return this.auditService.findAll();
  }

  /**
   * GET /audit/history?from=2026-01-01&to=2026-12-31
   * Must be declared BEFORE :positionId to avoid route shadowing.
   */
  @Get('history')
  @ApiOperation({ summary: 'Get audit logs within a date range' })
  @ApiQuery({ name: 'from', required: true, description: 'ISO date string (start)' })
  @ApiQuery({ name: 'to', required: true, description: 'ISO date string (end)' })
  findByDateRange(@Query() query: AuditLogQueryDto) {
    return this.auditService.findByDateRange(query.from, query.to);
  }

  /**
   * GET /audit/event/:eventType
   * e.g. /audit/event/position.created
   */
  @Get('event/:eventType')
  @ApiOperation({ summary: 'Get audit logs by event type' })
  @ApiParam({ name: 'eventType', example: 'position.created' })
  findByEventType(@Param('eventType') eventType: string) {
    return this.auditService.findByEventType(eventType);
  }

  /**
   * GET /audit/:positionId
   * Full history for a single position.
   */
  @Get(':positionId')
  @ApiOperation({ summary: 'Get audit history for a specific position' })
  @ApiParam({ name: 'positionId', description: 'UUID of the position' })
  findByPosition(@Param('positionId') positionId: string) {
    return this.auditService.findByPosition(positionId);
  }
}
