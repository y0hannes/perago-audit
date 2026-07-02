import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Routing key / event type:
   * position.created | position.updated | position.deleted | position.moved
   */
  @Column({ length: 64 })
  eventType: string;

  /** The position ID that was affected */
  @Column({ type: 'uuid' })
  entityId: string;

  /** Human-readable name of the position (if available in the event) */
  @Column({ length: 255, nullable: true })
  entityName: string;

  @Column({ type: 'uuid', nullable: true })
  oldParentId: string | null;

  @Column({ type: 'uuid', nullable: true })
  newParentId: string | null;

  /** Full raw event payload stored as JSON for future-proofing */
  @Column({ type: 'jsonb' })
  payload: object;

  @CreateDateColumn()
  createdAt: Date;
}
