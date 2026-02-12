import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { VisitSession } from './VisitSession.entity';

@Entity('feedback')
@Index(['visitSessionId'])
export class Feedback extends BaseEntity {
  @Column({ type: 'uuid', name: 'visit_session_id' })
  visitSessionId!: string;

  @ManyToOne(() => VisitSession, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visit_session_id' })
  visitSession!: VisitSession;

  @Column({ type: 'integer' })
  rating!: number;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
