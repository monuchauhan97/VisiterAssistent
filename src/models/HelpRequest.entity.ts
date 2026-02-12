import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { VisitSession } from './VisitSession.entity';

export enum HelpRequestStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CANCELLED = 'CANCELLED',
}

@Entity('help_requests')
@Index(['visitSessionId'])
@Index(['status'])
export class HelpRequest extends BaseEntity {
  @Column({ type: 'uuid', name: 'visit_session_id' })
  visitSessionId!: string;

  @ManyToOne(() => VisitSession, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visit_session_id' })
  visitSession!: VisitSession;

  @Column({ type: 'text' })
  message!: string;

  @Column({
    type: 'enum',
    enum: HelpRequestStatus,
    default: HelpRequestStatus.PENDING,
  })
  status!: HelpRequestStatus;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
