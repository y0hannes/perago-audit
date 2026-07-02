import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AuditLogQueryDto {
  @ApiPropertyOptional({ description: 'ISO date string — start of range' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'ISO date string — end of range' })
  @IsOptional()
  @IsDateString()
  to?: string;
}

export class AuditLogResponseDto {
  id: string;
  eventType: string;
  entityId: string;
  entityName: string;
  oldParentId: string | null;
  newParentId: string | null;
  payload: object;
  createdAt: Date;
}
