import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { VisitorCard } from './VisitorCard.entity';

@Entity('visitor_permissions')
@Index(['visitorCardId'], { unique: true })
export class VisitorPermission extends BaseEntity {
  @Column({ type: 'uuid', name: 'visitor_card_id', unique: true })
  visitorCardId!: string;

  @ManyToOne(() => VisitorCard, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visitor_card_id' })
  visitorCard!: VisitorCard;

  @Column({ type: 'boolean', default: false, name: 'allow_location_change' })
  allowLocationChange!: boolean;

  @Column({ type: 'boolean', default: false, name: 'allow_help_request' })
  allowHelpRequest!: boolean;

  @Column({ type: 'boolean', default: false, name: 'allow_re_navigation' })
  allowReNavigation!: boolean;

  @Column({ type: 'boolean', default: false, name: 'allow_feedback' })
  allowFeedback!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
