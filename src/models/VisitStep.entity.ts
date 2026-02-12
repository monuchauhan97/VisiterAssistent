import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { VisitSession } from './VisitSession.entity';

@Entity('visit_steps')
@Index(['visitSessionId', 'stepOrder'])
export class VisitStep extends BaseEntity {
  @Column({ type: 'uuid', name: 'visit_session_id' })
  visitSessionId!: string;

  @ManyToOne(() => VisitSession, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visit_session_id' })
  visitSession!: VisitSession;

  @Column({ type: 'integer', name: 'step_order' })
  stepOrder!: number;

  @Column({ type: 'text' })
  instruction!: string;

  @Column({ type: 'boolean', default: false })
  completed!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
