import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { VisitorCard } from './VisitorCard.entity';
import { BlueprintElement } from './BlueprintElement.entity';

export enum VisitSessionStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity('visit_sessions')
@Index(['visitorCardId'])
@Index(['status'])
@Index(['isDemo'])
export class VisitSession extends BaseEntity {
  @Column({ type: 'uuid', name: 'visitor_card_id', nullable: true })
  visitorCardId?: string;

  @ManyToOne(() => VisitorCard, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visitor_card_id' })
  visitorCard?: VisitorCard;

  @Column({ type: 'uuid', name: 'start_location_id', nullable: true })
  startLocationId?: string;

  @ManyToOne(() => BlueprintElement, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'start_location_id' })
  startLocation?: BlueprintElement;

  @Column({ type: 'uuid', name: 'current_location_id', nullable: true })
  currentLocationId?: string;

  @ManyToOne(() => BlueprintElement, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'current_location_id' })
  currentLocation?: BlueprintElement;

  @Column({
    type: 'enum',
    enum: VisitSessionStatus,
    default: VisitSessionStatus.ACTIVE,
  })
  status!: VisitSessionStatus;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_demo' })
  isDemo!: boolean;

  @Column({ type: 'timestamp', name: 'started_at', nullable: true })
  startedAt?: Date;

  @Column({ type: 'timestamp', name: 'ended_at', nullable: true })
  endedAt?: Date;
}
