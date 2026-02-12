import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { Building } from './Building.entity';
import { BlueprintElement } from './BlueprintElement.entity';

@Entity('visitor_cards')
@Index(['buildingId'])
@Index(['destinationElementId'])
export class VisitorCard extends BaseEntity {
  @Column({ type: 'uuid', name: 'building_id' })
  buildingId!: string;

  @ManyToOne(() => Building, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'building_id' })
  building!: Building;

  @Column({ type: 'varchar', length: 500 })
  purpose!: string;

  @Column({ type: 'uuid', name: 'destination_element_id', nullable: true })
  destinationElementId?: string;

  @ManyToOne(() => BlueprintElement, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'destination_element_id' })
  destinationElement?: BlueprintElement;

  @Column({ type: 'timestamp', name: 'expires_at', nullable: true })
  expiresAt?: Date;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
